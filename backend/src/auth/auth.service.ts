import {
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { UserStatus } from '@prisma/client';
import * as bcrypt from 'bcrypt';
import { randomUUID } from 'crypto';
import { PrismaService } from '../prisma/prisma.service';
import { LoginDto } from './dto/login.dto';
import { RefreshTokenPayload } from './auth.types';

function validTokenLifetime(value: string | undefined, fallback: string) {
  const normalized = value?.trim();
  return normalized && /^\d+(s|m|h|d|w|y)$/.test(normalized)
    ? normalized
    : fallback;
}

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
    private readonly config: ConfigService,
  ) {}

  async login(dto: LoginDto, ipAddress?: string, userAgent?: string) {
    const user = await this.prisma.user.findUnique({
      where: { username: dto.username.trim() },
      include: { roles: { include: { role: true } } },
    });

    if (!user || user.status !== UserStatus.ACTIVE) {
      throw new UnauthorizedException('Invalid username or password.');
    }

    const passwordMatches = await bcrypt.compare(dto.password, user.passwordHash);
    if (!passwordMatches) {
      throw new UnauthorizedException('Invalid username or password.');
    }

    const roles = user.roles.map((userRole) => userRole.role.name);
    if (dto.role && !roles.includes(dto.role)) {
      throw new UnauthorizedException('This account is not assigned to the selected role.');
    }
    const sessionId = randomUUID();
    const accessToken = await this.jwt.signAsync({
      sub: user.id,
      sid: sessionId,
      schoolId: user.schoolId,
      roles,
      type: 'access',
    });
    const refreshToken = await this.jwt.signAsync(
      { sub: user.id, sid: sessionId, type: 'refresh' },
      {
        expiresIn: (dto.rememberMe
          ? validTokenLifetime(this.config.get<string>('REFRESH_TOKEN_EXPIRES_IN'), '30d')
          : '1d') as any,
      },
    );

    const refreshHash = await bcrypt.hash(refreshToken, 12);
    const expiresAt = new Date(
      Date.now() + (dto.rememberMe ? 30 : 1) * 24 * 60 * 60 * 1000,
    );

    await this.prisma.$transaction([
      this.prisma.session.create({
        data: {
          id: sessionId,
          userId: user.id,
          refreshHash,
          expiresAt,
          ipAddress,
          userAgent,
        },
      }),
      this.prisma.user.update({
        where: { id: user.id },
        data: { lastLoginAt: new Date() },
      }),
      this.prisma.auditLog.create({
        data: {
          schoolId: user.schoolId,
          actorId: user.id,
          action: 'LOGIN_SUCCESS',
          entity: 'User',
          entityId: user.id,
          ipAddress,
        },
      }),
    ]);

    return {
      accessToken,
      refreshToken,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        schoolId: user.schoolId,
        roles,
      },
    };
  }

  async refresh(refreshToken: string) {
    let payload: RefreshTokenPayload;
    try {
      payload = await this.jwt.verifyAsync<RefreshTokenPayload>(refreshToken);
    } catch {
      throw new UnauthorizedException('Invalid or expired refresh token.');
    }
    if (payload.type !== 'refresh' || !payload.sub || !payload.sid) {
      throw new UnauthorizedException('Invalid refresh token.');
    }

    const session = await this.prisma.session.findUnique({
      where: { id: payload.sid },
      include: { user: { include: { roles: { include: { role: true } } } } },
    });
    if (!session || session.userId !== payload.sub || session.revokedAt || session.expiresAt <= new Date()) {
      throw new UnauthorizedException('Refresh session has expired.');
    }
    if (session.user.status !== UserStatus.ACTIVE || !(await bcrypt.compare(refreshToken, session.refreshHash))) {
      throw new UnauthorizedException('Invalid refresh token.');
    }

    const roles = session.user.roles.map((userRole) => userRole.role.name);
    const accessToken = await this.jwt.signAsync({ sub: session.user.id, sid: session.id, schoolId: session.user.schoolId, roles, type: 'access' });
    return { accessToken };
  }
}

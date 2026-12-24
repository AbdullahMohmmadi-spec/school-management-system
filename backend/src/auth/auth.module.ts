import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { AccessTokenGuard } from './guards/access-token.guard';
import { PermissionGuard } from './guards/permission.guard';

function validTokenLifetime(value: string | undefined, fallback: string) {
  const normalized = value?.trim();
  return normalized && /^\d+(s|m|h|d|w|y)$/.test(normalized)
    ? normalized
    : fallback;
}

@Module({
  imports: [
    JwtModule.registerAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        secret: config.getOrThrow<string>('JWT_SECRET'),
        signOptions: {
          expiresIn: validTokenLifetime(config.get<string>('JWT_EXPIRES_IN'), '15m') as any,
        },
      }),
    }),
  ],
  controllers: [AuthController],
  providers: [AuthService, AccessTokenGuard, PermissionGuard],
  exports: [JwtModule, AccessTokenGuard, PermissionGuard],
})
export class AuthModule {}

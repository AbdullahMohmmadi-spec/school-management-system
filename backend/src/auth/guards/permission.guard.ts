import { CanActivate, ExecutionContext, ForbiddenException, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { UserRoleName } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { REQUIRED_PERMISSIONS, REQUIRED_ROLES } from '../decorators/access.decorator';
import { AuthenticatedRequest } from '../auth.types';

@Injectable()
export class PermissionGuard implements CanActivate {
  constructor(private readonly reflector: Reflector, private readonly prisma: PrismaService) {}

  async canActivate(context: ExecutionContext) {
    const requiredRoles = this.reflector.getAllAndOverride<UserRoleName[]>(REQUIRED_ROLES, [context.getHandler(), context.getClass()]) ?? [];
    const requiredPermissions = this.reflector.getAllAndOverride<string[]>(REQUIRED_PERMISSIONS, [context.getHandler(), context.getClass()]) ?? [];
    if (!requiredRoles.length && !requiredPermissions.length) return true;

    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const roles = request.user?.roles ?? [];
    if (requiredRoles.length && !requiredRoles.some((role) => roles.includes(role))) throw new ForbiddenException('This role is not allowed to access this resource.');
    if (roles.includes(UserRoleName.SUPER_ADMIN)) return true;
    if (!requiredPermissions.length) return true;

    const user = await this.prisma.user.findUnique({
      where: { id: request.user.sub },
      include: { roles: { include: { role: { include: { permissions: { include: { permission: true } } } } } } },
    });
    const granted = new Set(user?.roles.flatMap((userRole) => userRole.role.permissions.map((entry) => entry.permission.key)) ?? []);
    if (!requiredPermissions.every((permission) => granted.has(permission))) throw new ForbiddenException('You do not have permission for this action.');
    return true;
  }
}

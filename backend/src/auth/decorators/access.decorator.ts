import { SetMetadata } from '@nestjs/common';
import { UserRoleName } from '@prisma/client';

export const REQUIRED_ROLES = 'required_roles';
export const REQUIRED_PERMISSIONS = 'required_permissions';

export const Roles = (...roles: UserRoleName[]) => SetMetadata(REQUIRED_ROLES, roles);
export const Permissions = (...permissions: string[]) => SetMetadata(REQUIRED_PERMISSIONS, permissions);

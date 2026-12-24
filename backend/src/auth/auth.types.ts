import { UserRoleName } from '@prisma/client';

export type AccessTokenPayload = {
  sub: string;
  sid: string;
  schoolId?: string | null;
  roles: UserRoleName[];
  type: 'access';
};

export type RefreshTokenPayload = {
  sub: string;
  sid: string;
  type: 'refresh';
};

export type AuthenticatedRequest = {
  user: AccessTokenPayload;
  headers: { authorization?: string };
};

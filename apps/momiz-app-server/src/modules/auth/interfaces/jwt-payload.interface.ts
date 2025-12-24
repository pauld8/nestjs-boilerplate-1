import { UserRole } from '@prisma/client';

export interface JwtPayload {
  sub: string; // user ID
  phoneNumber: string;
  role: UserRole;
  iat?: number; // issued at
  exp?: number; // expiration
}

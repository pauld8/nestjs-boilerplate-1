import { UserRole } from '@prisma/client';

declare global {
  namespace Express {
    interface User {
      userId: string;
      phoneNumber: string;
      role: UserRole;
    }
  }
}

import type { Prisma } from '../../generated/prisma/client';

export type PrismaUser = Prisma.UserGetPayload<Record<string, never>>;
export type SessionUser = Omit<PrismaUser, 'password'>;

declare global {
  namespace Express {
    // eslint-disable-next-line @typescript-eslint/no-empty-object-type
    interface User extends SessionUser {}
  }
}

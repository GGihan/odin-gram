import type { User as PrismaUser } from '../generated/prisma/client.js';

export type SessionUser = Omit<PrismaUser, 'password'>;

declare global {
  namespace Express {
    // eslint-disable-next-line @typescript-eslint/no-empty-object-type
    interface User extends SessionUser {}
  }
};
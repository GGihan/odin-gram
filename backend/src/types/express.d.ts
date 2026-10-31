import type { Prisma } from '../../generated/prisma/client';

export type PrismaUserWithProfile = Prisma.UserGetPayload<{
  include: { profile: true };
}>;

export type SessionUser = Omit<PrismaUserWithProfile, 'password'>;

declare global {
  namespace Express {
    // eslint-disable-next-line @typescript-eslint/no-empty-object-type
    interface User extends SessionUser {}
  }
}

export interface PaginatedResult<T> {
  items: T[];
  pagination: {
    hasMore: boolean;
    nextCursor: string | null;
  };
}

import { Prisma } from '../../generated/prisma/client';

/**
 * Define the selection object.
 * Using `satisfies` validates the keys against Prisma's schema
 * while preserving the exact literal types.
 */
export const publicUserSelect = {
  id: true,
  username: true,
  createdAt: true,
  updatedAt: true,
  profile: true,
} as const satisfies Prisma.UserSelect;

/**
 * Derive the exact return type automatically from the selection.
 */
export type PublicUser = Prisma.UserGetPayload<{
  select: typeof publicUserSelect;
}>;

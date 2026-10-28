import type { Prisma } from '../../generated/prisma/client';

export const profileBaseSelect = {
  id: true,
  displayName: true,
  avatarUrl: true,
  bio: true,
  userId: true,
} as const satisfies Prisma.ProfileSelect;

export type ProfileBase = Prisma.ProfileGetPayload<{
  select: typeof profileBaseSelect;
}>;

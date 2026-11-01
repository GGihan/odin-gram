import type { Prisma } from '../../generated/prisma/client';

const authorSelect = {
  id: true,
  profile: {
    select: {
      id: true,
      displayName: true,
      avatarUrl: true,
      userId: true,
    },
  },
} as const satisfies Prisma.UserSelect;

const followBaseSelect = {
  status: true,
  createdAt: true,
  updatedAt: true,
  sourceId: true,
  targetId: true,
} as const satisfies Prisma.FollowSelect;

export const followerRecordSelect = {
  ...followBaseSelect,
  source: {
    select: authorSelect,
  },
} as const satisfies Prisma.FollowSelect;

export type FollowerRecord = Prisma.FollowGetPayload<{
  select: typeof followerRecordSelect;
}>;

export const followingRecordSelect = {
  ...followBaseSelect,
  target: {
    select: authorSelect,
  },
} as const satisfies Prisma.FollowSelect;

export type FollowingRecord = Prisma.FollowGetPayload<{
  select: typeof followingRecordSelect;
}>;

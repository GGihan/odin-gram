import { Prisma } from '../../generated/prisma/client';
import { postCardSelect } from './post.projections';

/**
 * Define the selection object.
 * Using `satisfies` validates the keys against Prisma's schema
 * while preserving the exact literal types.
 */
export const userSummarySelect = {
  id: true,
  username: true,
  createdAt: true,
  profile: true,
} as const satisfies Prisma.UserSelect;

/**
 * Derive the exact return type automatically from the selection.
 */
export type UserSummary = Prisma.UserGetPayload<{
  select: typeof userSummarySelect;
}>;

export const userPageSelect = {
  ...userSummarySelect,
  posts: {
    select: postCardSelect,
    take: 10,
    orderBy: { createdAt: 'desc' },
  },
  _count: {
    select: {
      posts: true,
      comments: true,
      outgoingFollows: true,
      incomingFollows: true,
    },
  },
} as const satisfies Prisma.UserSelect;

export type UserPageData = Prisma.UserGetPayload<{
  select: typeof userPageSelect;
}>;

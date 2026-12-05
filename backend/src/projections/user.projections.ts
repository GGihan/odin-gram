import { Prisma, RequestStatus } from '../../generated/prisma/client';

/**
 * Define the selection object.
 * Using `satisfies` validates the keys against Prisma's schema
 * while preserving the exact literal types.
 */
export const userSummarySelect = {
  id: true,
  username: true,
  role: true,
  createdAt: true,
  updatedAt: true,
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
  _count: {
    select: {
      posts: true,
      comments: true,
      outgoingFollows: {
        where: {
          status: RequestStatus.ACCEPTED,
        },
      },
      incomingFollows: {
        where: {
          status: RequestStatus.ACCEPTED,
        },
      },
    },
  },
} as const satisfies Prisma.UserSelect;

export type UserPageData = Prisma.UserGetPayload<{
  select: typeof userPageSelect;
}>;

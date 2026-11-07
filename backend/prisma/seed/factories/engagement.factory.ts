import { faker } from '@faker-js/faker/locale/en';
import { RequestStatus, type Prisma } from '../../../generated/prisma/client';

export function makePostLikeInput(
  userId: string,
  postId: string,
): Prisma.PostLikeUncheckedCreateInput {
  return {
    userId,
    postId,
    createdAt: faker.date.recent({ days: 15 }),
  };
}

export function makeCommentLikeInput(
  userId: string,
  commentId: string,
): Prisma.CommentLikeUncheckedCreateInput {
  return {
    userId,
    commentId,
    createdAt: faker.date.recent({ days: 10 }),
  };
}

export function makeFollowInput(
  sourceId: string,
  targetId: string,
  status: RequestStatus = RequestStatus.ACCEPTED,
): Prisma.FollowUncheckedCreateInput {
  return {
    sourceId,
    targetId,
    status,
    createdAt: faker.date.recent({ days: 60 }),
  };
}

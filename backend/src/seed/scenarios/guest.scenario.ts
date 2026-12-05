import { faker } from '@faker-js/faker/locale/en';
import type { Prisma } from '../../../generated/prisma/client';
import { makePostCreateInput } from '../factories/post.factory';
import { makeCommentUncheckedInput } from '../factories/comment.factory';
import {
  makeCommentLikeInput,
  makeFollowInput,
  makePostLikeInput,
} from '../factories/engagement.factory';

export async function seedGuestScenario(
  tx: Prisma.TransactionClient,
  guestId: string,
) {
  // Grab a subset of existing non-guest users to interact with
  const existingUsers = await tx.user.findMany({
    where: { role: 'USER' },
    take: 12,
    select: { id: true },
  });

  if (existingUsers.length === 0) return;
  const userIds = existingUsers.map((u) => u.id);

  // Create starter posts for the guest
  const guestPosts = [];
  for (let i = 0; i < 6; i++) {
    const post = await tx.post.create({
      data: makePostCreateInput(guestId),
      select: { id: true },
    });
    guestPosts.push(post);
  }

  // Add comments & likes from existing users onto the guest's posts
  const commentPayloads = [];
  const postLikePayloads = [];

  for (const post of guestPosts) {
    const commenters = faker.helpers.arrayElements(userIds, {
      min: 3,
      max: 12,
    });
    for (const authorId of commenters) {
      commentPayloads.push(makeCommentUncheckedInput(post.id, authorId));
    }

    const likers = faker.helpers.arrayElements(userIds, { min: 2, max: 12 });
    for (const userId of likers) {
      postLikePayloads.push(makePostLikeInput(userId, post.id));
    }
  }

  const createdComments = await tx.comment.createManyAndReturn({
    data: commentPayloads,
    select: { id: true },
  });

  if (postLikePayloads.length > 0) {
    await tx.postLike.createMany({ data: postLikePayloads });
  }

  // Add likes on those comments
  const commentLikePayloads = createdComments.flatMap((comment) =>
    faker.helpers
      .arrayElements(userIds, { min: 1, max: 4 })
      .map((userId) => makeCommentLikeInput(userId, comment.id)),
  );

  if (commentLikePayloads.length > 0) {
    await tx.commentLike.createMany({ data: commentLikePayloads });
  }

  // Wire up Follows:
  const followingTargets = userIds.slice(0, 6);
  const acceptedFollowers = userIds.slice(3, 9);
  const pendingRequesters = userIds.slice(9, 12);

  await tx.follow.createMany({
    data: [
      ...followingTargets.map((targetId) =>
        makeFollowInput(guestId, targetId, 'ACCEPTED'),
      ),
      ...acceptedFollowers.map((sourceId) =>
        makeFollowInput(sourceId, guestId, 'ACCEPTED'),
      ),
      ...pendingRequesters.map((sourceId) =>
        makeFollowInput(sourceId, guestId, 'PENDING'),
      ),
    ],
  });
}

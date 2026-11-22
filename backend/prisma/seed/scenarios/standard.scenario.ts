import { faker } from '@faker-js/faker/locale/en';
import { makeUserWithProfileInput } from '../factories/user.factory';
import { makePostCreateInput } from '../factories/post.factory';
import { makeCommentUncheckedInput } from '../factories/comment.factory';
import {
  makeCommentLikeInput,
  makeFollowInput,
  makePostLikeInput,
} from '../factories/engagement.factory';
import { RequestStatus } from '../../../generated/prisma/enums';
import type { PrismaClient } from '../../../generated/prisma/client';

export async function runStandardScenario(prisma: PrismaClient) {
  // Seed Users
  const userPayloads = faker.helpers.multiple(
    () => makeUserWithProfileInput(),
    { count: 20 },
  );
  const users = await Promise.all(
    userPayloads.map((data) => prisma.user.create({ data })),
  );
  const userIds = users.map((u) => u.id);

  // Seed Posts with nested Attachments
  const createdPosts = [];
  for (const userId of userIds) {
    const postCount = faker.number.int({ min: 11, max: 31 });
    for (let i = 0; i < postCount; i++) {
      const post = await prisma.post.create({
        data: makePostCreateInput(userId),
      });
      createdPosts.push(post);
    }
  }

  // Batch Seed Comments
  const commentPayloads = [];
  for (const post of createdPosts) {
    const count = faker.number.int({ min: 10, max: 30 });
    for (let i = 0; i < count; i++) {
      commentPayloads.push(
        makeCommentUncheckedInput(post.id, faker.helpers.arrayElement(userIds)),
      );
    }
  }
  const createdComments = await prisma.comment.createManyAndReturn({
    data: commentPayloads,
    select: { id: true },
  });

  // Batch Seed PostLikes
  const postLikePayloads = [];
  for (const post of createdPosts) {
    const likers = faker.helpers.arrayElements(userIds, { min: 4, max: 20 });
    for (const likerId of likers) {
      postLikePayloads.push(makePostLikeInput(likerId, post.id));
    }
  }
  await prisma.postLike.createMany({ data: postLikePayloads });

  // Batch Seed CommentLikes
  const commentLikePayloads = [];
  for (const comment of createdComments) {
    // Pick 0 to 3 distinct users who like this comment
    const likers = faker.helpers.arrayElements(userIds, { min: 4, max: 20 });
    for (const likerId of likers) {
      commentLikePayloads.push(makeCommentLikeInput(likerId, comment.id));
    }
  }
  await prisma.commentLike.createMany({ data: commentLikePayloads });

  // Batch Seed Follows
  const followPayloads = [];
  for (const sourceId of userIds) {
    const potentialTargets = userIds.filter((id) => id !== sourceId);
    const targets = faker.helpers.arrayElements(potentialTargets, {
      min: 3,
      max: 20,
    });
    for (const targetId of targets) {
      followPayloads.push(
        makeFollowInput(sourceId, targetId, RequestStatus.ACCEPTED),
      );
    }
  }
  await prisma.follow.createMany({ data: followPayloads });
}

import { afterAll, afterEach, beforeEach, expect, test, vitest } from 'vitest';
import { describe } from 'vitest';
import { createAuthenticatedAgent } from '../helpers/auth-helper';
import { prisma } from '../../src/lib/prisma';
import type TestAgent from 'supertest/lib/agent';
import type {
  CreatePostRawInput,
  UpdatePostInput,
} from '../../src/schemas/post.schema';
import { postTestHelper } from '../helpers/post-helper';
import { followTestHelper } from '../helpers/follow-helper';
import { commentTestHelper } from '../helpers/comment-helper';
import { attachmentTestHelper } from '../helpers/attachment-helper';
import { cloudinaryService } from '../../src/services/cloudinary.service';

describe('Post Routes Integration Tests', () => {
  let agentA: TestAgent;
  let agentB: TestAgent;
  let agentC: TestAgent;
  let currentUser: Express.User;
  let userBob: Express.User;
  let userCharlie: Express.User;

  beforeEach(async () => {
    const setupA = await createAuthenticatedAgent();
    agentA = setupA.agent;
    currentUser = setupA.user;

    const setupB = await createAuthenticatedAgent(
      {},
      { displayName: 'Bob Test' },
    );
    agentB = setupB.agent;
    userBob = setupB.user;

    const setupC = await createAuthenticatedAgent(
      {},
      { displayName: 'Charlie Test' },
    );
    agentC = setupC.agent;
    userCharlie = setupC.user;
  });

  afterEach(() => {
    vitest.restoreAllMocks();
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  describe('POST /api/posts', () => {
    test('should create a new post with the given data', async () => {
      const postData: CreatePostRawInput = {
        title: 'New post',
        content: 'Hello test',
      };

      const res = await agentA.post('/api/posts').send(postData);

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);

      const post = res.body.data;
      expect(post.title).toBe(postData.title);
      expect(post.content).toBe(postData.content);
      expect(post.authorId).toBe(currentUser.id);
    });

    test('should return 400 when required fields are missing', async () => {
      const res = await agentA.post('/api/posts').send({});

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toMatch(/validation/i);
    });

    test('should create a post with attached media and link attachments in database', async () => {
      const att1 = await attachmentTestHelper.createAttachment(currentUser.id, {
        order: 0,
      });
      const att2 = await attachmentTestHelper.createAttachment(currentUser.id, {
        order: 1,
      });

      const postData: CreatePostRawInput = {
        title: 'Post with Photos',
        content: 'Look at these pictures',
        attachmentIds: [att1.id, att2.id],
      };

      const res = await agentA.post('/api/posts').send(postData);

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);

      const post = res.body.data;
      expect(post.attachments).toHaveLength(2);
      expect(post.attachments).toEqual(
        expect.arrayContaining([
          expect.objectContaining({ id: att1.id, order: 0 }),
          expect.objectContaining({ id: att2.id, order: 1 }),
        ]),
      );

      const updatedAttachments = await prisma.attachment.findMany({
        where: { id: { in: [att1.id, att2.id] } },
      });
      expect(updatedAttachments).toHaveLength(2);
      expect(updatedAttachments[0].postId).toBe(post.id);
      expect(updatedAttachments[1].postId).toBe(post.id);
    });

    test('should return 400 if attachmentIds contains more than 4 items', async () => {
      const postData: CreatePostRawInput = {
        title: 'Too many files',
        content: 'Exceeding limits',
        attachmentIds: [
          '00000000-0000-0000-0000-000000000001',
          '00000000-0000-0000-0000-000000000002',
          '00000000-0000-0000-0000-000000000003',
          '00000000-0000-0000-0000-000000000004',
          '00000000-0000-0000-0000-000000000005',
        ],
      };

      const res = await agentA.post('/api/posts').send(postData);

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });

    test('should return 400 if an attachmentId is not a valid UUID', async () => {
      const postData: CreatePostRawInput = {
        title: 'Invalid ID post',
        content: 'Testing invalid UUID format',
        attachmentIds: ['not-a-uuid'],
      };

      const res = await agentA.post('/api/posts').send(postData);

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });
  });

  describe('GET /api/posts/:postId', () => {
    test('should return post with given postId and 5 recent comments', async () => {
      const testPost = await postTestHelper.createPost(currentUser.id);

      const res = await agentA.get(`/api/posts/${testPost.id}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);

      const targetPost = res.body.data;
      expect(targetPost).toEqual(
        expect.objectContaining({
          id: testPost.id,
          title: testPost.title,
          content: testPost.content,
          author: expect.objectContaining({
            id: currentUser.id,
          }),
          attachments: expect.any(Array),
          comments: expect.any(Array),
          _count: expect.objectContaining({
            comments: expect.any(Number),
            likes: expect.any(Number),
          }),
        }),
      );

      expect(targetPost.comments.length).toBeLessThanOrEqual(5);
    });

    test('should return 404 when post does not exist', async () => {
      const nonExistentId = '00000000-0000-0000-0000-000000000000';

      const res = await agentA.get(`/api/posts/${nonExistentId}`);

      expect(res.status).toBe(404);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toMatch(/not found/i);
    });

    test('should return post with viewer context', async () => {
      const testPost = await postTestHelper.createPost(currentUser.id);
      const testComment = await commentTestHelper.createComment(
        currentUser.id,
        testPost.id,
      );

      const res = await agentA.get(`/api/posts/${testPost.id}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);

      expect(res.body.data).toEqual(
        expect.objectContaining({
          id: testPost.id,
        }),
      );

      expect(res.body.context).toBeDefined();
      expect(res.body.context.users).toBeDefined();
      expect(res.body.context.users[currentUser.id]).toEqual(
        expect.objectContaining({
          isSelf: true,
          isFollowing: false,
          isFollowedBy: false,
          hasPendingRequest: false,
        }),
      );
      expect(res.body.context.posts[testPost.id]).toEqual(
        expect.objectContaining({
          isLiked: false,
        }),
      );
      expect(res.body.context.comments[testComment.id]).toBeDefined();
    });
  });

  describe('GET /api/posts/feed', () => {
    test('should return user own posts and following user posts', async () => {
      const olderDate = new Date(Date.now() - 60_000);
      const currentUserPost = await postTestHelper.createPost(currentUser.id, {
        createdAt: olderDate,
      });
      const testFollowedPost = await postTestHelper.createPost(userBob.id);
      const userCharliePost = await postTestHelper.createPost(userCharlie.id);

      await followTestHelper.createFollow(
        currentUser.id,
        userBob.id,
        'ACCEPTED',
      );

      const res = await agentA.get(`/api/posts/feed`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);

      const feed = res.body.data;
      expect(Array.isArray(feed)).toBe(true);

      const feedPostIds = feed.map((p: { id: string }) => p.id);
      expect(feedPostIds).toContain(currentUserPost.id);
      expect(feedPostIds).toContain(testFollowedPost.id);

      expect(feedPostIds).not.toContain(userCharliePost.id);
      const firstDate = new Date(feed[0].createdAt).getTime();
      const secondDate = new Date(feed[1].createdAt).getTime();
      expect(firstDate).toBeGreaterThanOrEqual(secondDate);
    });

    test('should paginate feed posts correctly across pages', async () => {
      await followTestHelper.createFollow(
        currentUser.id,
        userBob.id,
        'ACCEPTED',
      );

      const now = Date.now();
      const olderPost = await postTestHelper.createPost(currentUser.id, {
        createdAt: new Date(now - 20_000),
      });
      const newerFollowedPost = await postTestHelper.createPost(userBob.id, {
        createdAt: new Date(now - 10_000),
      });

      const page1 = await agentA.get('/api/posts/feed?limit=1');
      expect(page1.status).toBe(200);
      expect(page1.body.success).toBe(true);
      expect(page1.body.data).toHaveLength(1);
      expect(page1.body.data[0].id).toBe(newerFollowedPost.id);
      expect(page1.body.pagination).toEqual({
        hasMore: true,
        nextCursor: newerFollowedPost.id,
      });

      const page2 = await agentA.get(
        `/api/posts/feed?limit=1&cursor=${page1.body.pagination.nextCursor}`,
      );
      expect(page2.status).toBe(200);
      expect(page2.body.success).toBe(true);
      expect(page2.body.data).toHaveLength(1);
      expect(page2.body.data[0].id).toBe(olderPost.id);
      expect(page2.body.pagination).toEqual({
        hasMore: false,
        nextCursor: null,
      });
    });

    test('should return empty posts array when posts do not exist', async () => {
      const res = await agentA.get(`/api/posts/feed`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(Array.isArray(res.body.data)).toBe(true);
      expect(res.body.data).toHaveLength(0);
      expect(res.body.pagination).toEqual({
        hasMore: false,
        nextCursor: null,
      });
    });

    test('should return posts with viewer context', async () => {
      const testPost = await postTestHelper.createPost(currentUser.id);
      const testComment = await commentTestHelper.createComment(
        currentUser.id,
        testPost.id,
      );

      const res = await agentA.get(`/api/posts/feed`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);

      expect(res.body.data[0]).toEqual(
        expect.objectContaining({
          id: testPost.id,
        }),
      );

      expect(res.body.context).toBeDefined();
      expect(res.body.context.users).toBeDefined();
      expect(res.body.context.users[currentUser.id]).toEqual(
        expect.objectContaining({
          isSelf: true,
          isFollowing: false,
          isFollowedBy: false,
          hasPendingRequest: false,
        }),
      );
      expect(res.body.context.posts[testPost.id]).toEqual(
        expect.objectContaining({
          isLiked: false,
        }),
      );
      expect(res.body.context.comments[testComment.id]).toBeDefined();
    });
  });

  describe('PATCH /api/posts/:postId', () => {
    test('should update post and return updated post', async () => {
      const currentUserPost = await postTestHelper.createPost(currentUser.id);
      const updateData: UpdatePostInput = {
        title: 'new title',
        content: 'new content',
      };

      const res = await agentA
        .patch(`/api/posts/${currentUserPost.id}`)
        .send(updateData);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);

      const updatedPost = res.body.data;
      expect(updatedPost).toEqual(
        expect.objectContaining({
          id: currentUserPost.id,
          title: updateData.title,
          content: updateData.content,
          author: expect.objectContaining({
            id: currentUser.id,
          }),
          attachments: expect.any(Array),
          comments: expect.any(Array),
          _count: expect.objectContaining({
            comments: expect.any(Number),
            likes: expect.any(Number),
          }),
        }),
      );
    });

    test('should allow partial update post', async () => {
      const currentUserPost = await postTestHelper.createPost(currentUser.id);
      const updateData: UpdatePostInput = {
        title: 'new title',
      };

      const res = await agentA
        .patch(`/api/posts/${currentUserPost.id}`)
        .send(updateData);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);

      const updatedPost = res.body.data;
      expect(updatedPost.title).toBe(updateData.title);
      expect(updatedPost.content).toBe(currentUserPost.content);
    });

    test('should not allow empty update post', async () => {
      const currentUserPost = await postTestHelper.createPost(currentUser.id);

      const res = await agentA
        .patch(`/api/posts/${currentUserPost.id}`)
        .send({});

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
      expect(res.body.errors[0].message).toMatch(/at least one field/i);
    });

    test('should return 404 when post does not exist', async () => {
      const nonExistentId = '00000000-0000-0000-0000-000000000000';
      const updateData: UpdatePostInput = {
        title: 'new title',
      };

      const res = await agentA
        .patch(`/api/posts/${nonExistentId}`)
        .send(updateData);

      expect(res.status).toBe(404);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toMatch(/not found/i);
    });

    test('should not allow updating different users post', async () => {
      const userCharliePost = await postTestHelper.createPost(userCharlie.id);
      const updateData: UpdatePostInput = {
        title: 'new title',
      };

      const res = await agentA
        .patch(`/api/posts/${userCharliePost.id}`)
        .send(updateData);

      expect(res.status).toBe(403);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toMatch(/not authorized/i);
    });
  });

  describe('DELETE /api/posts/:postId', () => {
    test('should delete post', async () => {
      const currentUserPost = await postTestHelper.createPost(currentUser.id);

      const res = await agentA.delete(`/api/posts/${currentUserPost.id}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);

      const deletedPost = await prisma.post.findUnique({
        where: {
          id: currentUserPost.id,
        },
      });

      expect(deletedPost).toBeNull();
    });

    test('should return 404 when post does not exist', async () => {
      const nonExistentId = '00000000-0000-0000-0000-000000000000';

      const res = await agentA.delete(`/api/posts/${nonExistentId}`);

      expect(res.status).toBe(404);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toMatch(/not found/i);
    });

    test('should not allow deleting different users post', async () => {
      const userCharliePost = await postTestHelper.createPost(userCharlie.id);

      const res = await agentA.delete(`/api/posts/${userCharliePost.id}`);

      expect(res.status).toBe(403);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toMatch(/not authorized/i);
    });

    test('should delete post, cascade delete attachments in DB, and trigger Cloudinary deletion', async () => {
      const currentUserPost = await postTestHelper.createPost(currentUser.id);

      const att1 = await attachmentTestHelper.createAttachment(currentUser.id, {
        postId: currentUserPost.id,
        url: 'https://res.cloudinary.com/test/image/upload/v1234567890/odin-gram/dev/attachments/sample1.png',
        order: 0,
      });
      const att2 = await attachmentTestHelper.createAttachment(currentUser.id, {
        postId: currentUserPost.id,
        url: 'https://res.cloudinary.com/test/image/upload/v1234567890/odin-gram/dev/attachments/sample2.png',
        order: 1,
      });

      const deleteSpy = vitest
        .spyOn(cloudinaryService, 'deleteFromCloud')
        .mockResolvedValue({ result: 'ok' });

      const res = await agentA.delete(`/api/posts/${currentUserPost.id}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);

      expect(deleteSpy).toHaveBeenCalledTimes(2);
      expect(deleteSpy).toHaveBeenCalledWith(
        'odin-gram/dev/attachments/sample1',
      );
      expect(deleteSpy).toHaveBeenCalledWith(
        'odin-gram/dev/attachments/sample2',
      );

      const dbPost = await prisma.post.findUnique({
        where: { id: currentUserPost.id },
      });
      expect(dbPost).toBeNull();

      const dbAttachments = await prisma.attachment.findMany({
        where: { id: { in: [att1.id, att2.id] } },
      });
      expect(dbAttachments).toHaveLength(0);
    });

    test('should successfully delete post even if Cloudinary deletion rejects (resilience via Promise.allSettled)', async () => {
      const currentUserPost = await postTestHelper.createPost(currentUser.id);

      await attachmentTestHelper.createAttachment(currentUser.id, {
        postId: currentUserPost.id,
        url: 'https://res.cloudinary.com/test/image/upload/v1234567890/odin-gram/dev/attachments/orphan.png',
      });

      vitest
        .spyOn(cloudinaryService, 'deleteFromCloud')
        .mockRejectedValue(new Error('Cloudinary timeout'));

      const res = await agentA.delete(`/api/posts/${currentUserPost.id}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);

      const dbPost = await prisma.post.findUnique({
        where: { id: currentUserPost.id },
      });
      expect(dbPost).toBeNull();
    });
  });

  describe('POST /api/posts/:postId/likes', () => {
    test('should like a post successfully', async () => {
      const targetPost = await postTestHelper.createPost(userBob.id);

      const res = await agentA.post(`/api/posts/${targetPost.id}/likes`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);

      const likeRecord = await prisma.postLike.findUnique({
        where: {
          userId_postId: {
            userId: currentUser.id,
            postId: targetPost.id,
          },
        },
      });
      expect(likeRecord).not.toBeNull();
    });

    test('should be idempotent when liking an already liked post', async () => {
      const targetPost = await postTestHelper.createPost(userBob.id);

      await prisma.postLike.create({
        data: {
          postId: targetPost.id,
          userId: currentUser.id,
        },
      });

      const res = await agentA.post(`/api/posts/${targetPost.id}/likes`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);

      const likes = await prisma.postLike.findMany({
        where: {
          postId: targetPost.id,
          userId: currentUser.id,
        },
      });
      expect(likes).toHaveLength(1);
    });

    test('should return 404 when post does not exist', async () => {
      const nonExistentId = '00000000-0000-0000-0000-000000000000';

      const res = await agentA.post(`/api/posts/${nonExistentId}/likes`);

      expect(res.status).toBe(404);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toMatch(/not found/i);
    });
  });

  describe('DELETE /api/posts/:postId/likes', () => {
    test('should unlike a previously liked post', async () => {
      const targetPost = await postTestHelper.createPost(userBob.id);

      await prisma.postLike.create({
        data: {
          postId: targetPost.id,
          userId: currentUser.id,
        },
      });

      const res = await agentA.delete(`/api/posts/${targetPost.id}/likes`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);

      const likeRecord = await prisma.postLike.findUnique({
        where: {
          userId_postId: {
            userId: currentUser.id,
            postId: targetPost.id,
          },
        },
      });
      expect(likeRecord).toBeNull();
    });

    test('should be idempotent when unliking a post that is not liked', async () => {
      const targetPost = await postTestHelper.createPost(userBob.id);

      const res = await agentA.delete(`/api/posts/${targetPost.id}/likes`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
    });

    test('should return 404 when post does not exist', async () => {
      const nonExistentId = '00000000-0000-0000-0000-000000000000';

      const res = await agentA.delete(`/api/posts/${nonExistentId}/likes`);

      expect(res.status).toBe(404);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toMatch(/not found/i);
    });
  });
});

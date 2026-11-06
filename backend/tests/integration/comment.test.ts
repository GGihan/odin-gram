import type TestAgent from 'supertest/lib/agent';
import { afterAll, afterEach, beforeEach, expect, test, vitest } from 'vitest';
import { describe } from 'vitest';
import { createAuthenticatedAgent } from '../helpers/auth-helper';
import { prisma } from '../../src/lib/prisma';
import type {
  CreateCommentInput,
  UpdateCommentInput,
} from '../../src/schemas/comment.schema';
import { postTestHelper } from '../helpers/post-helper';
import type { Post } from '../../generated/prisma/client';
import { commentTestHelper } from '../helpers/comment-helper';

describe('Comment Routes Integration Tests', () => {
  let agentA: TestAgent;
  let agentB: TestAgent;
  let agentC: TestAgent;
  let currentUser: Express.User;
  let userBob: Express.User;
  let userCharlie: Express.User;
  let currentUserPost: Post;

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

    currentUserPost = await postTestHelper.createPost(currentUser.id);
  });

  afterEach(() => {
    vitest.restoreAllMocks();
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  describe('POST /api/posts/:postId/comments', () => {
    test('should create a new comment with the given data', async () => {
      const commentData: CreateCommentInput = {
        content: 'hello test',
      };

      const res = await agentA
        .post(`/api/posts/${currentUserPost.id}/comments`)
        .send(commentData);

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);

      const comment = res.body.data;
      expect(comment.content).toBe(commentData.content);
      expect(comment.authorId).toBe(currentUser.id);
    });

    test('should return 400 when required fields are missing', async () => {
      const res = await agentA
        .post(`/api/posts/${currentUserPost.id}/comments`)
        .send({});

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toMatch(/validation/i);
    });

    test('should return 404 when post does not exist', async () => {
      const nonExistentId = '00000000-0000-0000-0000-000000000000';
      const commentData: CreateCommentInput = {
        content: 'hello test',
      };

      const res = await agentA
        .post(`/api/posts/${nonExistentId}/comments`)
        .send(commentData);

      expect(res.status).toBe(404);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toMatch(/not found/i);
    });
  });

  describe('GET /api/posts/:postId/comments', () => {
    test('should return comments for specified postId', async () => {
      const olderDate = new Date(Date.now() - 60_000);
      const firstComment = await commentTestHelper.createComment(
        currentUser.id,
        currentUserPost.id,
        {
          createdAt: olderDate,
        },
      );
      const secondComment = await commentTestHelper.createComment(
        currentUser.id,
        currentUserPost.id,
      );

      const res = await agentA.get(`/api/posts/${currentUserPost.id}/comments`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);

      const comments = res.body.data;
      expect(Array.isArray(comments)).toBe(true);

      const firstDate = new Date(comments[0].createdAt).getTime();
      const secondDate = new Date(comments[1].createdAt).getTime();
      expect(firstDate).toBeGreaterThanOrEqual(secondDate);

      expect(comments.length).toEqual(2);

      expect(comments[0]).toEqual(
        expect.objectContaining({
          id: secondComment.id,
          content: expect.any(String),
          author: expect.objectContaining({
            id: currentUser.id,
          }),
          _count: expect.objectContaining({
            likes: expect.any(Number),
          }),
        }),
      );
    });

    test('should paginate comments correctly across pages', async () => {
      const now = Date.now();
      const c1 = await commentTestHelper.createComment(
        currentUser.id,
        currentUserPost.id,
        {
          createdAt: new Date(now - 20_000),
        },
      );
      const c2 = await commentTestHelper.createComment(
        currentUser.id,
        currentUserPost.id,
        {
          createdAt: new Date(now - 10_000),
        },
      );

      const page1 = await agentA.get(
        `/api/posts/${currentUserPost.id}/comments?limit=1`,
      );
      expect(page1.status).toBe(200);
      expect(page1.body.success).toBe(true);
      expect(page1.body.data).toHaveLength(1);
      expect(page1.body.data[0].id).toBe(c2.id);
      expect(page1.body.pagination).toEqual({
        hasMore: true,
        nextCursor: c2.id,
      });

      const page2 = await agentA.get(
        `/api/posts/${currentUserPost.id}/comments?limit=1&cursor=${page1.body.pagination.nextCursor}`,
      );
      expect(page2.status).toBe(200);
      expect(page2.body.success).toBe(true);
      expect(page2.body.data).toHaveLength(1);
      expect(page2.body.data[0].id).toBe(c1.id);
      expect(page2.body.pagination).toEqual({
        hasMore: false,
        nextCursor: null,
      });
    });

    test('should return 404 when post does not exist', async () => {
      const nonExistentId = '00000000-0000-0000-0000-000000000000';

      const res = await agentA.get(`/api/posts/${nonExistentId}/comments`);

      expect(res.status).toBe(404);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toMatch(/not found/i);
    });

    test('should return comments with viewer context', async () => {
      const testComment = await commentTestHelper.createComment(
        currentUser.id,
        currentUserPost.id,
      );

      const res = await agentA.get(`/api/posts/${currentUserPost.id}/comments`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);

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
      expect(res.body.context.comments[testComment.id]).toEqual(
        expect.objectContaining({
          isLiked: false,
        }),
      );
    });
  });

  describe('PATCH /api/comments/:commentId', () => {
    test('should update comment and return updated comment', async () => {
      const firstComment = await commentTestHelper.createComment(
        currentUser.id,
        currentUserPost.id,
      );
      const updateData: UpdateCommentInput = {
        content: 'new content',
      };

      const res = await agentA
        .patch(`/api/comments/${firstComment.id}`)
        .send(updateData);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);

      const comment = res.body.data;
      expect(comment).toEqual(
        expect.objectContaining({
          id: firstComment.id,
          content: updateData.content,
          author: expect.objectContaining({
            id: currentUser.id,
          }),
          _count: expect.objectContaining({
            likes: expect.any(Number),
          }),
        }),
      );
    });

    test('should not allow empty update comment', async () => {
      const firstComment = await commentTestHelper.createComment(
        currentUser.id,
        currentUserPost.id,
      );

      const res = await agentA
        .patch(`/api/comments/${firstComment.id}`)
        .send({});

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toMatch(/validation/i);
    });

    test('should return 404 when comment does not exist', async () => {
      const firstComment = await commentTestHelper.createComment(
        currentUser.id,
        currentUserPost.id,
      );
      const nonExistentId = '00000000-0000-0000-0000-000000000000';
      const updateData: UpdateCommentInput = {
        content: 'new content',
      };

      const res = await agentA
        .patch(`/api/comments/${nonExistentId}`)
        .send(updateData);

      expect(res.status).toBe(404);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toMatch(/not found/i);
    });

    test('should not allow updating different users comment', async () => {
      const bobComment = await commentTestHelper.createComment(
        userBob.id,
        currentUserPost.id,
      );
      const updateData: UpdateCommentInput = {
        content: 'new content',
      };

      const res = await agentA
        .patch(`/api/comments/${bobComment.id}`)
        .send(updateData);

      expect(res.status).toBe(403);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toMatch(/not authorized/i);
    });
  });

  describe('DELETE /api/comments/:commentId', () => {
    test('should delete comment', async () => {
      const firstComment = await commentTestHelper.createComment(
        currentUser.id,
        currentUserPost.id,
      );

      const res = await agentA.delete(`/api/comments/${firstComment.id}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);

      const deletedComment = await prisma.comment.findUnique({
        where: {
          id: firstComment.id,
        },
      });

      expect(deletedComment).toBeNull();
    });

    test('should return 404 when comment does not exist', async () => {
      const nonExistentId = '00000000-0000-0000-0000-000000000000';

      const res = await agentA.delete(`/api/comments/${nonExistentId}`);

      expect(res.status).toBe(404);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toMatch(/not found/i);
    });

    test('should not allow deleting different users comment', async () => {
      const bobComment = await commentTestHelper.createComment(
        userBob.id,
        currentUserPost.id,
      );

      const res = await agentC.delete(`/api/comments/${bobComment.id}`);

      expect(res.status).toBe(403);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toMatch(/not authorized/i);
    });

    test('should allow post author to delete any post comment', async () => {
      const bobComment = await commentTestHelper.createComment(
        userBob.id,
        currentUserPost.id,
      );

      const res = await agentA.delete(`/api/comments/${bobComment.id}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.message).toMatch(/deleted/i);

      const deletedComment = await prisma.comment.findUnique({
        where: {
          id: bobComment.id,
        },
      });

      expect(deletedComment).toBeNull();
    });
  });

  describe('POST /api/comments/:commentId/likes', () => {
    test('should like a comment successfully', async () => {
      const comment = await commentTestHelper.createComment(
        userBob.id,
        currentUserPost.id,
      );

      const res = await agentA.post(`/api/comments/${comment.id}/likes`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);

      const likeRecord = await prisma.commentLike.findUnique({
        where: {
          userId_commentId: {
            userId: currentUser.id,
            commentId: comment.id,
          },
        },
      });
      expect(likeRecord).not.toBeNull();
    });

    test('should be idempotent when liking an already liked comment', async () => {
      const comment = await commentTestHelper.createComment(
        userBob.id,
        currentUserPost.id,
      );

      await prisma.commentLike.create({
        data: {
          commentId: comment.id,
          userId: currentUser.id,
        },
      });

      const res = await agentA.post(`/api/comments/${comment.id}/likes`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);

      const likes = await prisma.commentLike.findMany({
        where: {
          commentId: comment.id,
          userId: currentUser.id,
        },
      });
      expect(likes).toHaveLength(1);
    });

    test('should return 404 when comment does not exist', async () => {
      const nonExistentId = '00000000-0000-0000-0000-000000000000';

      const res = await agentA.post(`/api/comments/${nonExistentId}/likes`);

      expect(res.status).toBe(404);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toMatch(/not found/i);
    });
  });

  describe('DELETE /api/comments/:commentId/likes', () => {
    test('should unlike a previously liked comment', async () => {
      const comment = await commentTestHelper.createComment(
        userBob.id,
        currentUserPost.id,
      );

      await prisma.commentLike.create({
        data: {
          commentId: comment.id,
          userId: currentUser.id,
        },
      });

      const res = await agentA.delete(`/api/comments/${comment.id}/likes`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);

      const likeRecord = await prisma.commentLike.findUnique({
        where: {
          userId_commentId: {
            userId: currentUser.id,
            commentId: comment.id,
          },
        },
      });
      expect(likeRecord).toBeNull();
    });

    test('should be idempotent when unliking a comment that is not liked', async () => {
      const comment = await commentTestHelper.createComment(
        userBob.id,
        currentUserPost.id,
      );

      const res = await agentA.delete(`/api/comments/${comment.id}/likes`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
    });

    test('should return 404 when comment does not exist', async () => {
      const nonExistentId = '00000000-0000-0000-0000-000000000000';

      const res = await agentA.delete(`/api/comments/${nonExistentId}/likes`);

      expect(res.status).toBe(404);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toMatch(/not found/i);
    });
  });
});

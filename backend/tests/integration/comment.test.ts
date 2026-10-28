import type TestAgent from 'supertest/lib/agent';
import { afterAll, afterEach, beforeEach, expect, test, vitest } from 'vitest';
import { describe } from 'vitest';
import { createAuthenticatedAgent } from '../helpers/auth-helper';
import { prisma } from '../../src/lib/prisma';
import type { CreateCommentInput } from '../../src/schemas/comment.schema';
import { postTestHelper } from '../helpers/post-helper';
import type { Post } from '../../generated/prisma/client';

describe('Chat Routes Integration Tests', () => {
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

      const comment = res.body.data.comment;

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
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
});

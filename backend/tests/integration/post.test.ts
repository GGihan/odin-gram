import { afterAll, afterEach, beforeEach, expect, test, vitest } from 'vitest';
import { describe } from 'vitest';
import { createAuthenticatedAgent } from '../helpers/auth-helper';
import { prisma } from '../../src/lib/prisma';
import type TestAgent from 'supertest/lib/agent';
import type { CreatePostInput } from '../../src/schemas/post.schema';
import { postTestHelper } from '../helpers/post-helper';

describe('Chat Routes Integration Tests', () => {
  let agentA: TestAgent;
  let currentUser: Express.User;

  beforeEach(async () => {
    const setupA = await createAuthenticatedAgent();
    agentA = setupA.agent;
    currentUser = setupA.user;
  });

  afterEach(() => {
    vitest.restoreAllMocks();
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  describe('POST /api/posts', () => {
    test('should create a new post with the given data', async () => {
      const postData: CreatePostInput = {
        title: 'New post',
        content: 'Hello test',
      };

      const res = await agentA.post('/api/posts').send(postData);

      const post = res.body.data.post;

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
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
  });

  describe('GET /api/posts/:postId', () => {
    test('should return post with given postId and 5 recent comments', async () => {
      const testPost = await postTestHelper.createPost(currentUser.id);

      const res = await agentA.get(`/api/posts/${testPost.id}`);

      const targetPost = res.body.data.post;

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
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
    });

    test('should return 404 when post does not exist', async () => {
      const nonExistentId = '00000000-0000-0000-0000-000000000000';

      const res = await agentA.get(`/api/posts/${nonExistentId}`);

      expect(res.status).toBe(404);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toMatch(/not found/i);
    });
  });
});

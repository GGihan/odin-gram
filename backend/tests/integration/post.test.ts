import { afterAll, afterEach, beforeEach, expect, test, vitest } from 'vitest';
import { describe } from 'vitest';
import { createAuthenticatedAgent } from '../helpers/auth-helper';
import { prisma } from '../../src/lib/prisma';
import type TestAgent from 'supertest/lib/agent';
import type { CreatePostInput } from '../../src/schemas/post.schema';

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
});

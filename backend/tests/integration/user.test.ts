import { afterAll, beforeEach, describe, test } from 'vitest';
import { prisma } from '../../src/lib/prisma';
import {
  createAuthenticatedAgent,
  createTestUser,
} from '../helpers/auth-helper';
import type TestAgent from 'supertest/lib/agent';
import { expect } from 'vitest';
import type { UserSummary } from '../../src/projections/user.projections';
import { postTestHelper } from '../helpers/post-helper';

describe('User Routes Integration Tests', () => {
  afterAll(async () => {
    await prisma.$disconnect();
  });

  let agent: TestAgent;
  let currentUser: Express.User;
  let userAlice: Express.User;
  let userBob: Express.User;
  let userCharlie: Express.User;

  beforeEach(async () => {
    const setup = await createAuthenticatedAgent(
      {},
      { displayName: 'Test User' },
    );
    agent = setup.agent;
    currentUser = setup.user;

    const alice = await createTestUser({}, { displayName: 'Alice Walker' });
    userAlice = alice.testUser;

    const bob = await createTestUser({}, { displayName: 'Bob Dylan' });
    userBob = bob.testUser;

    const charlie = await createTestUser({}, { displayName: 'Charlie Dylan' });
    userCharlie = charlie.testUser;
  });

  describe('GET /api/users', () => {
    test('should return matching users for a partial search', async () => {
      const res = await agent.get('/api/users?search=ali');

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.users).toHaveLength(1);
      expect(res.body.data.users[0]).toEqual(
        expect.objectContaining({
          id: userAlice.id,
          username: userAlice.username,
          createdAt: expect.any(String),
          profile: expect.objectContaining({
            displayName: userAlice.profile?.displayName,
            bio: userAlice.profile?.bio,
          }),
        }),
      );
      expect(res.body.data.users[0]).not.toHaveProperty('password');
    });

    test('should perform case-insensitive search', async () => {
      const res = await agent.get('/api/users?search=BOB');

      expect(res.status).toBe(200);
      expect(res.body.data.users).toHaveLength(1);
      expect(res.body.data.users[0].profile.displayName).toBe(
        userBob.profile?.displayName,
      );
    });

    test('should paginate matching search users correctly across pages', async () => {
      const page1 = await agent.get('/api/users?search=Dylan&limit=1');

      expect(page1.status).toBe(200);
      expect(page1.body.success).toBe(true);
      expect(page1.body.data.users).toHaveLength(1);
      expect(page1.body.data.pagination).toEqual({
        hasMore: true,
        nextCursor: expect.any(String),
      });

      const firstUser = page1.body.data.users[0];
      const nextCursor = page1.body.data.pagination.nextCursor;

      const page2 = await agent.get(
        `/api/users?search=Dylan&limit=1&cursor=${nextCursor}`,
      );
      expect(page2.status).toBe(200);
      expect(page2.body.success).toBe(true);
      expect(page2.body.data.users).toHaveLength(1);
      expect(page2.body.data.users[0].id).not.toBe(firstUser.id);
      expect(page2.body.data.pagination).toEqual({
        hasMore: false,
        nextCursor: null,
      });
    });

    test('should exclude the current user from search results', async () => {
      const res = await agent.get('/api/users?search=Test');

      expect(res.status).toBe(200);
      const foundCurrent = res.body.data.users.some(
        (user: UserSummary) => user.id === currentUser.id,
      );
      expect(foundCurrent).toBe(false);
    });

    test('should return empty search results if search is omitted', async () => {
      const res = await agent.get('/api/users');

      expect(res.status).toBe(200);
      expect(res.body.data.users).toHaveLength(0);
    });
  });

  describe('GET /api/user/:userId', () => {
    test('should return user with 10 recent posts with count', async () => {
      const res = await agent.get(`/api/users/${userAlice.id}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.user).toEqual(
        expect.objectContaining({
          id: userAlice.id,
          profile: expect.any(Object),
          posts: expect.any(Array),
        }),
      );

      expect(res.body.data.user._count).toEqual({
        posts: expect.any(Number),
        comments: expect.any(Number),
        outgoingFollows: expect.any(Number),
        incomingFollows: expect.any(Number),
      });

      const posts = res.body.data.user.posts;
      expect(posts.length).toBeLessThanOrEqual(10);
    });

    test('returns 404 when target user does not exist', async () => {
      const nonExistentId = '00000000-0000-0000-0000-000000000000';
      const res = await agent.get(`/api/users/${nonExistentId}`);

      expect(res.status).toBe(404);
      expect(res.body.success).toBe(false);
    });
  });

  describe('GET /api/users/:userId/posts', () => {
    test('should return user own posts', async () => {
      const olderDate = new Date(Date.now() - 60_000);
      const oldCurrentUserPost = await postTestHelper.createPost(
        currentUser.id,
        {
          createdAt: olderDate,
        },
      );
      const newCurrentUserPost = await postTestHelper.createPost(
        currentUser.id,
      );
      const otherUserPost = await postTestHelper.createPost(userBob.id);

      const res = await agent.get(`/api/users/${currentUser.id}/posts`);

      const posts = res.body.data.posts;

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(Array.isArray(posts)).toBe(true);

      const postIds = posts.map((p: { id: string }) => p.id);
      expect(postIds).toContain(oldCurrentUserPost.id);
      expect(postIds).toContain(newCurrentUserPost.id);

      expect(postIds).not.toContain(otherUserPost.id);
      const firstDate = new Date(posts[0].createdAt).getTime();
      const secondDate = new Date(posts[1].createdAt).getTime();
      expect(firstDate).toBeGreaterThanOrEqual(secondDate);
    });

    test('should return empty posts array when posts do not exist', async () => {
      const res = await agent.get(`/api/users/${currentUser.id}/posts`);

      const posts = res.body.data.posts;

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(Array.isArray(posts)).toBe(true);
      expect(posts.length).toBeLessThan(1);
    });

    test('should paginate user posts correctly across pages', async () => {
      const now = Date.now();
      const olderPost = await postTestHelper.createPost(currentUser.id, {
        createdAt: new Date(now - 20_000),
      });
      const newerPost = await postTestHelper.createPost(currentUser.id, {
        createdAt: new Date(now - 10_000),
      });

      const page1 = await agent.get(
        `/api/users/${currentUser.id}/posts?limit=1`,
      );
      expect(page1.status).toBe(200);
      expect(page1.body.success).toBe(true);
      expect(page1.body.data.posts).toHaveLength(1);
      expect(page1.body.data.posts[0].id).toBe(newerPost.id);
      expect(page1.body.data.pagination).toEqual({
        hasMore: true,
        nextCursor: newerPost.id,
      });

      const page2 = await agent.get(
        `/api/users/${currentUser.id}/posts?limit=1&cursor=${page1.body.data.pagination.nextCursor}`,
      );
      expect(page2.status).toBe(200);
      expect(page2.body.success).toBe(true);
      expect(page2.body.data.posts).toHaveLength(1);
      expect(page2.body.data.posts[0].id).toBe(olderPost.id);
      expect(page2.body.data.pagination).toEqual({
        hasMore: false,
        nextCursor: null,
      });
    });
  });
});

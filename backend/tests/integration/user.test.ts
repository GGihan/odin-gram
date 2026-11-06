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
import { followTestHelper } from '../helpers/follow-helper';
import { RequestStatus } from '../../generated/prisma/enums';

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

      expect(Array.isArray(res.body.data)).toBe(true);
      expect(res.body.data).toHaveLength(1);
      expect(res.body.data[0]).toEqual(
        expect.objectContaining({
          id: userAlice.id,
          username: userAlice.username,
          createdAt: expect.any(String),
          profile: expect.objectContaining({
            displayName: userAlice.profile?.displayName,
            avatarUrl: userAlice.profile?.avatarUrl,
            bio: userAlice.profile?.bio,
          }),
        }),
      );
      expect(res.body.data[0]).not.toHaveProperty('password');
    });

    test('should perform case-insensitive search', async () => {
      const res = await agent.get('/api/users?search=BOB');

      expect(res.status).toBe(200);
      expect(res.body.data).toHaveLength(1);
      expect(res.body.data[0].profile.displayName).toBe(
        userBob.profile?.displayName,
      );
    });

    test('should paginate matching search users correctly across pages', async () => {
      const page1 = await agent.get('/api/users?search=Dylan&limit=1');

      expect(page1.status).toBe(200);
      expect(page1.body.success).toBe(true);
      expect(page1.body.data).toHaveLength(1);
      expect(page1.body.pagination).toEqual({
        hasMore: true,
        nextCursor: expect.any(String),
      });

      const firstUser = page1.body.data[0];
      expect(page1.body.context?.users?.[firstUser.id]).toBeDefined();

      const nextCursor = page1.body.pagination.nextCursor;
      const page2 = await agent.get(
        `/api/users?search=Dylan&limit=1&cursor=${nextCursor}`,
      );

      expect(page2.status).toBe(200);
      expect(page2.body.success).toBe(true);
      expect(page2.body.data).toHaveLength(1);
      expect(page2.body.data[0].id).not.toBe(firstUser.id);
      expect(page2.body.pagination).toEqual({
        hasMore: false,
        nextCursor: null,
      });

      const secondUser = page2.body.data[0];
      expect(page2.body.context?.users?.[secondUser.id]).toBeDefined();
    });

    test('should exclude the current user from search results', async () => {
      const res = await agent.get('/api/users?search=Test');

      expect(res.status).toBe(200);
      const foundCurrent = res.body.data.some(
        (user: UserSummary) => user.id === currentUser.id,
      );
      expect(foundCurrent).toBe(false);
    });

    test('should return empty search results if search is omitted', async () => {
      const res = await agent.get('/api/users');

      expect(res.status).toBe(200);
      expect(res.body.data).toHaveLength(0);
      expect(res.body.pagination).toEqual({
        hasMore: false,
        nextCursor: null,
      });
    });

    test('should include viewer context alongside data', async () => {
      const res = await agent.get('/api/users?search=ali');

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toHaveLength(1);

      expect(res.body.data[0].id).toBe(userAlice.id);

      expect(res.body.context).toBeDefined();
      expect(res.body.context.users[userAlice.id]).toEqual(
        expect.objectContaining({
          isSelf: false,
          isFollowing: false,
          isFollowedBy: false,
          hasPendingRequest: false,
        }),
      );
    });
  });

  describe('GET /api/user/:userId', () => {
    test('should return user directly under data', async () => {
      const res = await agent.get(`/api/users/${userAlice.id}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toEqual(
        expect.objectContaining({
          id: userAlice.id,
          username: userAlice.username,
          profile: expect.any(Object),
        }),
      );
      expect(res.body.data).not.toHaveProperty('user');
    });

    test('should return user with viewer context outside data and counts inside entity', async () => {
      const res = await agent.get(`/api/users/${userAlice.id}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);

      expect(res.body.data).toEqual(
        expect.objectContaining({
          id: userAlice.id,
          _count: expect.objectContaining({
            posts: expect.any(Number),
            comments: expect.any(Number),
          }),
        }),
      );
      expect(res.body.data).not.toHaveProperty('viewerContext');

      expect(res.body.context).toBeDefined();
      expect(res.body.context.users).toBeDefined();
      expect(res.body.context.users[userAlice.id]).toEqual(
        expect.objectContaining({
          isSelf: false,
          isFollowing: false,
          isFollowedBy: false,
          hasPendingRequest: false,
        }),
      );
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
        { createdAt: olderDate },
      );
      const newCurrentUserPost = await postTestHelper.createPost(
        currentUser.id,
      );
      const otherUserPost = await postTestHelper.createPost(userBob.id);

      const res = await agent.get(`/api/users/${currentUser.id}/posts`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);

      const posts = res.body.data;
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

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(Array.isArray(res.body.data)).toBe(true);
      expect(res.body.data).toHaveLength(0);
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
      expect(page1.body.data).toHaveLength(1);
      expect(page1.body.data[0].id).toBe(newerPost.id);
      expect(page1.body.pagination).toEqual({
        hasMore: true,
        nextCursor: newerPost.id,
      });

      const page2 = await agent.get(
        `/api/users/${currentUser.id}/posts?limit=1&cursor=${page1.body.pagination.nextCursor}`,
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
  });

  describe('GET /api/users/:userId/followers', () => {
    test('should return accepted followers for the target user', async () => {
      await followTestHelper.createFollow(
        userAlice.id,
        currentUser.id,
        RequestStatus.ACCEPTED,
      );
      await followTestHelper.createFollow(
        userBob.id,
        currentUser.id,
        RequestStatus.ACCEPTED,
      );
      await followTestHelper.createFollow(
        userCharlie.id,
        currentUser.id,
        RequestStatus.PENDING,
      );

      const res = await agent.get(`/api/users/${currentUser.id}/followers`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);

      const followers = res.body.data;
      expect(Array.isArray(followers)).toBe(true);
      expect(followers).toHaveLength(2);

      const followerIds = followers.map(
        (f: { sourceId?: string; source?: { id: string } }) =>
          f.sourceId ?? f.source?.id,
      );
      expect(followerIds).toContain(userAlice.id);
      expect(followerIds).toContain(userBob.id);
      expect(followerIds).not.toContain(userCharlie.id);
    });

    test('should return empty list when user has no followers', async () => {
      const res = await agent.get(`/api/users/${currentUser.id}/followers`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toHaveLength(0);
    });

    test('should paginate followers correctly across pages', async () => {
      await followTestHelper.createFollow(
        userAlice.id,
        currentUser.id,
        RequestStatus.ACCEPTED,
      );
      await followTestHelper.createFollow(
        userBob.id,
        currentUser.id,
        RequestStatus.ACCEPTED,
      );

      const page1 = await agent.get(
        `/api/users/${currentUser.id}/followers?limit=1`,
      );

      expect(page1.status).toBe(200);
      expect(page1.body.success).toBe(true);
      expect(page1.body.data).toHaveLength(1);
      expect(page1.body.pagination).toEqual({
        hasMore: true,
        nextCursor: expect.any(String),
      });

      const nextCursor = page1.body.pagination.nextCursor;
      const page2 = await agent.get(
        `/api/users/${currentUser.id}/followers?limit=1&cursor=${nextCursor}`,
      );

      expect(page2.status).toBe(200);
      expect(page2.body.success).toBe(true);
      expect(page2.body.data).toHaveLength(1);
      expect(
        page2.body.data[0].sourceId ?? page2.body.data[0].source?.id,
      ).not.toBe(page1.body.data[0].sourceId ?? page1.body.data[0].source?.id);
      expect(page2.body.pagination).toEqual({
        hasMore: false,
        nextCursor: null,
      });
    });

    test('should return followers with viewer context', async () => {
      await followTestHelper.createFollow(
        userAlice.id,
        currentUser.id,
        RequestStatus.ACCEPTED,
      );

      const res = await agent.get(`/api/users/${currentUser.id}/followers`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);

      expect(res.body.data[0]).toEqual(
        expect.objectContaining({
          sourceId: userAlice.id,
        }),
      );

      expect(res.body.context).toBeDefined();
      expect(res.body.context.users).toBeDefined();
      expect(res.body.context.users[userAlice.id]).toEqual(
        expect.objectContaining({
          isSelf: false,
          isFollowing: false,
          isFollowedBy: true,
          hasPendingRequest: false,
        }),
      );
    });
  });

  describe('GET /api/users/:userId/following', () => {
    test('should return users that the target user is following', async () => {
      await followTestHelper.createFollow(
        currentUser.id,
        userAlice.id,
        RequestStatus.ACCEPTED,
      );
      await followTestHelper.createFollow(
        currentUser.id,
        userBob.id,
        RequestStatus.ACCEPTED,
      );
      await followTestHelper.createFollow(
        currentUser.id,
        userCharlie.id,
        RequestStatus.PENDING,
      );

      const res = await agent.get(`/api/users/${currentUser.id}/following`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);

      const following = res.body.data;
      expect(Array.isArray(following)).toBe(true);
      expect(following).toHaveLength(2);

      const targetIds = following.map(
        (f: { targetId?: string; target?: { id: string } }) =>
          f.targetId ?? f.target?.id,
      );
      expect(targetIds).toContain(userAlice.id);
      expect(targetIds).toContain(userBob.id);
      expect(targetIds).not.toContain(userCharlie.id);
    });

    test('should return empty list when user follows no one', async () => {
      const res = await agent.get(`/api/users/${currentUser.id}/following`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toHaveLength(0);
    });

    test('should paginate following correctly across pages', async () => {
      await followTestHelper.createFollow(
        currentUser.id,
        userAlice.id,
        RequestStatus.ACCEPTED,
      );
      await followTestHelper.createFollow(
        currentUser.id,
        userBob.id,
        RequestStatus.ACCEPTED,
      );

      const page1 = await agent.get(
        `/api/users/${currentUser.id}/following?limit=1`,
      );

      expect(page1.status).toBe(200);
      expect(page1.body.success).toBe(true);
      expect(page1.body.data).toHaveLength(1);
      expect(page1.body.pagination).toEqual({
        hasMore: true,
        nextCursor: expect.any(String),
      });

      const nextCursor = page1.body.pagination.nextCursor;
      const page2 = await agent.get(
        `/api/users/${currentUser.id}/following?limit=1&cursor=${nextCursor}`,
      );

      expect(page2.status).toBe(200);
      expect(page2.body.success).toBe(true);
      expect(page2.body.data).toHaveLength(1);
      expect(
        page2.body.data[0].targetId ?? page2.body.data[0].target?.id,
      ).not.toBe(page1.body.data[0].targetId ?? page1.body.data[0].target?.id);
      expect(page2.body.pagination).toEqual({
        hasMore: false,
        nextCursor: null,
      });
    });

    test('should return following with viewer context', async () => {
      await followTestHelper.createFollow(
        currentUser.id,
        userAlice.id,
        RequestStatus.ACCEPTED,
      );

      const res = await agent.get(`/api/users/${currentUser.id}/following`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);

      expect(res.body.data[0]).toEqual(
        expect.objectContaining({
          targetId: userAlice.id,
        }),
      );

      expect(res.body.context).toBeDefined();
      expect(res.body.context.users).toBeDefined();
      expect(res.body.context.users[userAlice.id]).toEqual(
        expect.objectContaining({
          isSelf: false,
          isFollowing: true,
          isFollowedBy: false,
          hasPendingRequest: false,
        }),
      );
    });
  });
});

import {
  afterAll,
  afterEach,
  beforeEach,
  describe,
  expect,
  test,
  vitest,
} from 'vitest';
import { prisma } from '../../src/lib/prisma';
import type TestAgent from 'supertest/lib/agent';
import {
  createAuthenticatedAgent,
  createTestUser,
} from '../helpers/auth-helper';
import { followTestHelper } from '../helpers/follow-helper';
import { RequestStatus } from '../../generated/prisma/enums';
import app from '../../src/app';
import request from 'supertest';

describe('Follow Routes Integration Tests', () => {
  afterAll(async () => {
    await prisma.$disconnect();
  });

  afterEach(() => {
    vitest.restoreAllMocks();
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

  describe('POST /api/follows/requests', () => {
    test('should create a pending follow request', async () => {
      const res = await agent
        .post('/api/follows/requests')
        .send({ targetId: userAlice.id });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);

      const follow = res.body.data;
      expect(follow).toBeDefined();
      expect(follow.target).toBeDefined();

      const followRecord = await prisma.follow.findUnique({
        where: {
          sourceId_targetId: {
            sourceId: currentUser.id,
            targetId: userAlice.id,
          },
        },
      });

      expect(followRecord).not.toBeNull();
      expect(followRecord?.status).toBe(RequestStatus.PENDING);
    });

    test('should return 400 when targetId is missing or invalid', async () => {
      const res = await agent.post('/api/follows/requests').send({});

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });

    test('should return 400 when attempting to follow oneself', async () => {
      const res = await agent
        .post('/api/follows/requests')
        .send({ targetId: currentUser.id });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toMatch(/cannot follow yourself/i);
    });

    test('should return 401 when unauthenticated', async () => {
      const res = await request(app)
        .post('/api/follows/requests')
        .send({ targetId: userAlice.id });

      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
    });
  });

  describe('GET /api/follows/requests/incoming', () => {
    test('should return incoming pending follow requests', async () => {
      await followTestHelper.createFollow(
        userAlice.id,
        currentUser.id,
        RequestStatus.PENDING,
      );
      await followTestHelper.createFollow(
        userBob.id,
        currentUser.id,
        RequestStatus.PENDING,
      );
      await followTestHelper.createFollow(
        userCharlie.id,
        currentUser.id,
        RequestStatus.ACCEPTED,
      );

      const res = await agent.get('/api/follows/requests/incoming');

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);

      const items = res.body.data;
      expect(Array.isArray(items)).toBe(true);
      expect(items).toHaveLength(2);
      expect(items[0].source).toBeDefined();

      const sourceIds = items.map(
        (item: { sourceId?: string; source?: { id: string } }) =>
          item.sourceId ?? item.source?.id,
      );
      expect(sourceIds).toContain(userAlice.id);
      expect(sourceIds).toContain(userBob.id);
      expect(sourceIds).not.toContain(userCharlie.id);
    });

    test('should paginate incoming requests correctly', async () => {
      await followTestHelper.createFollow(
        userAlice.id,
        currentUser.id,
        RequestStatus.PENDING,
      );
      await followTestHelper.createFollow(
        userBob.id,
        currentUser.id,
        RequestStatus.PENDING,
      );

      const page1 = await agent.get('/api/follows/requests/incoming?limit=1');

      expect(page1.status).toBe(200);
      expect(page1.body.success).toBe(true);
      expect(page1.body.data).toHaveLength(1);
      expect(page1.body.pagination).toEqual({
        hasMore: true,
        nextCursor: expect.any(String),
      });

      const nextCursor = page1.body.pagination.nextCursor;
      const page2 = await agent.get(
        `/api/follows/requests/incoming?limit=1&cursor=${nextCursor}`,
      );

      expect(page2.status).toBe(200);
      expect(page2.body.success).toBe(true);
      expect(page2.body.data).toHaveLength(1);
      expect(page2.body.pagination).toEqual({
        hasMore: false,
        nextCursor: null,
      });
    });

    test('should return empty list when there are no incoming requests', async () => {
      const res = await agent.get('/api/follows/requests/incoming');

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(Array.isArray(res.body.data)).toBe(true);
      expect(res.body.data).toHaveLength(0);
      expect(res.body.pagination).toEqual({
        hasMore: false,
        nextCursor: null,
      });
    });

    test('should return followers with viewer context', async () => {
      await followTestHelper.createFollow(
        userAlice.id,
        currentUser.id,
        RequestStatus.PENDING,
      );
      await followTestHelper.createFollow(
        userBob.id,
        currentUser.id,
        RequestStatus.PENDING,
      );

      const res = await agent.get('/api/follows/requests/incoming');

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
      expect(res.body.context.users[userBob.id]).toEqual(
        expect.objectContaining({
          isSelf: false,
          isFollowing: false,
          isFollowedBy: false,
          hasPendingRequest: false,
        }),
      );
    });
  });

  describe('GET /api/follows/requests/outgoing', () => {
    test('should return outgoing pending follow requests', async () => {
      await followTestHelper.createFollow(
        currentUser.id,
        userAlice.id,
        RequestStatus.PENDING,
      );
      await followTestHelper.createFollow(
        currentUser.id,
        userBob.id,
        RequestStatus.PENDING,
      );
      await followTestHelper.createFollow(
        currentUser.id,
        userCharlie.id,
        RequestStatus.ACCEPTED,
      );

      const res = await agent.get('/api/follows/requests/outgoing');

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);

      const items = res.body.data;
      expect(Array.isArray(items)).toBe(true);
      expect(items).toHaveLength(2);
      expect(items[0].target).toBeDefined();

      const targetIds = items.map(
        (item: { targetId?: string; target?: { id: string } }) =>
          item.targetId ?? item.target?.id,
      );
      expect(targetIds).toContain(userAlice.id);
      expect(targetIds).toContain(userBob.id);
      expect(targetIds).not.toContain(userCharlie.id);
    });

    test('should paginate outgoing requests correctly', async () => {
      await followTestHelper.createFollow(
        currentUser.id,
        userAlice.id,
        RequestStatus.PENDING,
      );
      await followTestHelper.createFollow(
        currentUser.id,
        userBob.id,
        RequestStatus.PENDING,
      );

      const page1 = await agent.get('/api/follows/requests/outgoing?limit=1');

      expect(page1.status).toBe(200);
      expect(page1.body.success).toBe(true);
      expect(page1.body.data).toHaveLength(1);
      expect(page1.body.pagination).toEqual({
        hasMore: true,
        nextCursor: expect.any(String),
      });

      const nextCursor = page1.body.pagination.nextCursor;
      const page2 = await agent.get(
        `/api/follows/requests/outgoing?limit=1&cursor=${nextCursor}`,
      );

      expect(page2.status).toBe(200);
      expect(page2.body.success).toBe(true);
      expect(page2.body.data).toHaveLength(1);
      expect(page2.body.pagination).toEqual({
        hasMore: false,
        nextCursor: null,
      });
    });

    test('should return empty list when there are no outgoing requests', async () => {
      const res = await agent.get('/api/follows/requests/outgoing');

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(Array.isArray(res.body.data)).toBe(true);
      expect(res.body.data).toHaveLength(0);
      expect(res.body.pagination).toEqual({
        hasMore: false,
        nextCursor: null,
      });
    });

    test('should return outgoing requests with viewer context', async () => {
      await followTestHelper.createFollow(
        currentUser.id,
        userAlice.id,
        RequestStatus.PENDING,
      );
      await followTestHelper.createFollow(
        currentUser.id,
        userBob.id,
        RequestStatus.PENDING,
      );

      const res = await agent.get('/api/follows/requests/outgoing');

      expect(res.body.context).toBeDefined();
      expect(res.body.context.users).toBeDefined();
      expect(res.body.context.users[userAlice.id]).toEqual(
        expect.objectContaining({
          isSelf: false,
          isFollowing: false,
          isFollowedBy: false,
          hasPendingRequest: true,
        }),
      );
      expect(res.body.context.users[userBob.id]).toEqual(
        expect.objectContaining({
          isSelf: false,
          isFollowing: false,
          isFollowedBy: false,
          hasPendingRequest: true,
        }),
      );
    });
  });

  describe('DELETE /api/follows/requests/:targetId', () => {
    test('should cancel an outgoing pending follow request', async () => {
      await followTestHelper.createFollow(
        currentUser.id,
        userAlice.id,
        RequestStatus.PENDING,
      );

      const res = await agent.delete(`/api/follows/requests/${userAlice.id}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.message).toMatch(/canceled successfully/i);

      const record = await prisma.follow.findUnique({
        where: {
          sourceId_targetId: {
            sourceId: currentUser.id,
            targetId: userAlice.id,
          },
        },
      });

      expect(record).toBeNull();
    });

    test('should return 404 when cancelling a non-existent follow request', async () => {
      const nonExistentId = '00000000-0000-0000-0000-000000000000';
      const res = await agent.delete(`/api/follows/requests/${nonExistentId}`);

      expect(res.status).toBe(404);
      expect(res.body.success).toBe(false);
    });
  });

  describe('POST /api/follows/requests/:sourceId/accept', () => {
    test('should accept an incoming pending follow request', async () => {
      await followTestHelper.createFollow(
        userAlice.id,
        currentUser.id,
        RequestStatus.PENDING,
      );

      const res = await agent.post(
        `/api/follows/requests/${userAlice.id}/accept`,
      );

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);

      const follow = res.body.data;
      expect(follow).toBeDefined();
      expect(follow.source).toBeDefined();

      const updatedRecord = await prisma.follow.findUnique({
        where: {
          sourceId_targetId: {
            sourceId: userAlice.id,
            targetId: currentUser.id,
          },
        },
      });

      expect(updatedRecord?.status).toBe(RequestStatus.ACCEPTED);
    });

    test('should return 404 when accepting existing follow', async () => {
      await followTestHelper.createFollow(
        userAlice.id,
        currentUser.id,
        RequestStatus.ACCEPTED,
      );

      const res = await agent.post(
        `/api/follows/requests/${userAlice.id}/accept`,
      );

      expect(res.status).toBe(404);
      expect(res.body.success).toBe(false);
    });

    test('should return 404 when accepting a non-existent or non-pending follow request', async () => {
      const nonExistentId = '00000000-0000-0000-0000-000000000000';
      const res = await agent.post(
        `/api/follows/requests/${nonExistentId}/accept`,
      );

      expect(res.status).toBe(404);
      expect(res.body.success).toBe(false);
    });
  });

  describe('DELETE /api/follows/requests/:sourceId/decline', () => {
    test('should decline and delete an incoming pending follow request', async () => {
      await followTestHelper.createFollow(
        userAlice.id,
        currentUser.id,
        RequestStatus.PENDING,
      );

      const res = await agent.delete(
        `/api/follows/requests/${userAlice.id}/decline`,
      );

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.message).toMatch(/declined successfully/i);

      const record = await prisma.follow.findUnique({
        where: {
          sourceId_targetId: {
            sourceId: userAlice.id,
            targetId: currentUser.id,
          },
        },
      });

      expect(record).toBeNull();
    });

    test('should return when declining an accepted follow', async () => {
      await followTestHelper.createFollow(
        userAlice.id,
        currentUser.id,
        RequestStatus.ACCEPTED,
      );

      const res = await agent.delete(
        `/api/follows/requests/${userAlice.id}/decline`,
      );

      expect(res.status).toBe(404);
      expect(res.body.success).toBe(false);
    });

    test('should return 404 when declining a non-existent request', async () => {
      const nonExistentId = '00000000-0000-0000-0000-000000000000';
      const res = await agent.delete(
        `/api/follows/requests/${nonExistentId}/decline`,
      );

      expect(res.status).toBe(404);
      expect(res.body.success).toBe(false);
    });
  });

  describe('DELETE /api/follows/followers/:sourceId', () => {
    test('should remove an existing follower', async () => {
      await followTestHelper.createFollow(
        userAlice.id,
        currentUser.id,
        RequestStatus.ACCEPTED,
      );

      const res = await agent.delete(`/api/follows/followers/${userAlice.id}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.message).toMatch(/removed successfully/i);

      const record = await prisma.follow.findUnique({
        where: {
          sourceId_targetId: {
            sourceId: userAlice.id,
            targetId: currentUser.id,
          },
        },
      });

      expect(record).toBeNull();
    });

    test('should return 404 when removing an pending follower', async () => {
      await followTestHelper.createFollow(
        userAlice.id,
        currentUser.id,
        RequestStatus.PENDING,
      );

      const res = await agent.delete(`/api/follows/followers/${userAlice.id}`);

      expect(res.status).toBe(404);
      expect(res.body.success).toBe(false);
    });

    test('should return 404 when removing a follower that does not exist', async () => {
      const nonExistentId = '00000000-0000-0000-0000-000000000000';
      const res = await agent.delete(`/api/follows/followers/${nonExistentId}`);

      expect(res.status).toBe(404);
      expect(res.body.success).toBe(false);
    });
  });

  describe('DELETE /api/follows/:targetId', () => {
    test('should unfollow a currently followed user', async () => {
      await followTestHelper.createFollow(
        currentUser.id,
        userAlice.id,
        RequestStatus.ACCEPTED,
      );

      const res = await agent.delete(`/api/follows/${userAlice.id}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.message).toMatch(/removed successfully/i);

      const record = await prisma.follow.findUnique({
        where: {
          sourceId_targetId: {
            sourceId: currentUser.id,
            targetId: userAlice.id,
          },
        },
      });

      expect(record).toBeNull();
    });

    test('should return 404 when unfollowing a pending followed user', async () => {
      await followTestHelper.createFollow(
        currentUser.id,
        userAlice.id,
        RequestStatus.PENDING,
      );

      const res = await agent.delete(`/api/follows/${userAlice.id}`);

      expect(res.status).toBe(404);
      expect(res.body.success).toBe(false);
    });

    test('should return 404 when unfollowing a user that is not followed', async () => {
      const nonExistentId = '00000000-0000-0000-0000-000000000000';
      const res = await agent.delete(`/api/follows/${nonExistentId}`);

      expect(res.status).toBe(404);
      expect(res.body.success).toBe(false);
    });
  });
});

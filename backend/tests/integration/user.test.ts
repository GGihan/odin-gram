import { afterAll, beforeEach, describe, test } from 'vitest';
import { prisma } from '../../src/lib/prisma';
import {
  createAuthenticatedAgent,
  createTestUser,
} from '../helpers/auth-helper';
import type TestAgent from 'supertest/lib/agent';
import { expect } from 'vitest';
import type { PublicUser } from '../../prisma/projections/user.projections';

describe('User Routes Integration Tests', () => {
  afterAll(async () => {
    await prisma.$disconnect();
  });

  describe('GET /api/users', () => {
    let agent: TestAgent;
    let currentUser: Express.User;
    let userAlice: Express.User;
    let userBob: Express.User;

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
    });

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

    test('should exclude the current user from search results', async () => {
      const res = await agent.get('/api/users?search=Test');

      expect(res.status).toBe(200);
      const foundCurrent = res.body.data.users.some(
        (user: PublicUser) => user.id === currentUser.id,
      );
      expect(foundCurrent).toBe(false);
    });

    test('should return empty search results if search is omitted', async () => {
      const res = await agent.get('/api/users');

      expect(res.status).toBe(200);
      expect(res.body.data.users).toHaveLength(0);
    });
  });
});

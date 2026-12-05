import request from 'supertest';
import app from '../../src/app';
import {
  createAuthenticatedAgent,
  createTestUser,
} from '../helpers/auth-helper';
import { afterAll, beforeEach, describe, expect, test } from 'vitest';
import { prisma } from '../../src/lib/prisma';

describe('Auth Routes Integration Tests', () => {
  afterAll(async () => {
    await prisma.$disconnect();
  });

  describe('POST /api/auth/register', () => {
    test('should successfully register a new user with valid data', async () => {
      const newUser = {
        username: 'test',
        password: 'Password123!',
        passwordConfirm: 'Password123!',
      };

      const response = await request(app)
        .post('/api/auth/register')
        .send(newUser);

      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);

      const user = response.body.data;
      expect(user).toEqual(
        expect.objectContaining({
          id: expect.any(String),
          username: newUser.username,
          role: 'USER',
          createdAt: expect.any(String),
          profile: expect.objectContaining({
            displayName: newUser.username,
            avatarUrl: expect.any(String),
            bio: null,
          }),
        }),
      );

      expect(user.password).toBeUndefined();

      const dbUser = await prisma.user.findUnique({
        where: { id: user.id },
      });

      expect(dbUser).not.toBeNull();
      expect(dbUser?.username).toBe(newUser.username);
    });

    test('should return 400 when required fields are missing', async () => {
      const invalidUser = {
        username: 'No Credentials User',
      };

      const response = await request(app)
        .post('/api/auth/register')
        .send(invalidUser);

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.errors).toBeDefined();
    });

    test('should return 400 when password does not meet criteria', async () => {
      const weakPasswordUser = {
        username: 'weak_pass_user',
        password: '123',
        passwordConfirm: '123',
      };

      const response = await request(app)
        .post('/api/auth/register')
        .send(weakPasswordUser);

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });

    test('should return 409 if username is already taken', async () => {
      await request(app).post('/api/auth/register').send({
        username: 'existing_user',
        password: 'Password123!',
        passwordConfirm: 'Password123!',
      });

      const response = await request(app).post('/api/auth/register').send({
        username: 'existing_user',
        password: 'Password123!',
        passwordConfirm: 'Password123!',
      });

      expect(response.status).toBe(409);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toEqual(expect.any(String));

      const dbUser = await prisma.user.findUnique({
        where: { username: 'existing_user' },
      });
      expect(dbUser).not.toBeNull();
      expect(dbUser?.username).toBe('existing_user');
    });
  });

  describe('POST /api/auth/login', () => {
    test('should successfully login a user with valid credentials', async () => {
      const { testUser, rawPassword } = await createTestUser();

      const response = await request(app).post('/api/auth/login').send({
        username: testUser.username,
        password: rawPassword,
      });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);

      const user = response.body.data;
      expect(user).toEqual(
        expect.objectContaining({
          id: testUser.id,
          username: testUser.username,
          role: 'USER',
          createdAt: expect.any(String),
          profile: expect.objectContaining({
            displayName: testUser.profile?.displayName,
            avatarUrl: testUser.profile?.avatarUrl,
            bio: expect.toBeOneOf([expect.any(String), null]),
          }),
        }),
      );

      expect(user.password).toBeUndefined();

      expect(response.headers['set-cookie']).toBeDefined();
      expect(response.headers['set-cookie'][0]).toMatch(/sid/);
    });

    test('should return 401 when password is incorrect', async () => {
      const { testUser } = await createTestUser();

      const response = await request(app).post('/api/auth/login').send({
        username: testUser.username,
        password: 'WrongPassword!',
      });

      expect(response.status).toBe(401);
      expect(response.body.success).toBe(false);
    });

    test('should return 401 when username does not exist', async () => {
      const { rawPassword } = await createTestUser();

      const response = await request(app).post('/api/auth/login').send({
        username: 'non_existent_user',
        password: rawPassword,
      });

      expect(response.status).toBe(401);
      expect(response.body.success).toBe(false);
    });

    test('should return 400 when credentials are missing from payload', async () => {
      const response = await request(app).post('/api/auth/login').send({});

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });
  });

  describe('POST /api/auth/logout', () => {
    test('should successfully log out an authenticated user', async () => {
      const { agent } = await createAuthenticatedAgent();

      const logoutRes = await agent.post('/api/auth/logout');

      expect(logoutRes.status).toBe(200);
      expect(logoutRes.body.success).toBe(true);
    });
  });

  describe('GET /api/auth/me', () => {
    test('should successfully send the current logged in user', async () => {
      const { agent, user } = await createAuthenticatedAgent();

      const res = await agent.get('/api/auth/me');

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);

      const currentUserData = res.body.data;
      expect(currentUserData).toEqual(
        expect.objectContaining({
          id: user.id,
          username: user.username,
          role: 'USER',
          createdAt: expect.any(String),
          profile: expect.objectContaining({
            displayName: user.profile?.displayName,
            avatarUrl: user.profile?.avatarUrl,
            bio: expect.toBeOneOf([expect.any(String), null]),
          }),
        }),
      );

      expect(currentUserData.password).toBeUndefined();
    });

    test('should send NULL when not logged in', async () => {
      const res = await request(app).get('/api/auth/me');

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toBeNull();
    });
  });

  describe('POST /api/auth/guest', () => {
    beforeEach(async () => {
      await Promise.all(Array.from({ length: 12 }, () => createTestUser()));
    });

    test('should create a guest user, log them in, and seed social graph data', async () => {
      const agent = request.agent(app);
      const response = await agent.post('/api/auth/guest');

      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);

      const user = response.body.data;
      expect(user).toEqual(
        expect.objectContaining({
          id: expect.any(String),
          username: expect.stringMatching(/^guest_[0-9a-f]{16}$/),
          role: 'GUEST',
          createdAt: expect.any(String),
          updatedAt: expect.any(String),
          profile: expect.objectContaining({
            displayName: expect.any(String),
            avatarUrl: expect.any(String),
            bio: expect.toBeOneOf([expect.any(String), null]),
          }),
        }),
      );

      expect(user.password).toBeUndefined();

      //  Verify Passport session cookie was set and works on /me
      expect(response.headers['set-cookie']).toBeDefined();
      expect(response.headers['set-cookie'][0]).toMatch(/sid/);

      const meRes = await agent.get('/api/auth/me');
      expect(meRes.status).toBe(200);
      expect(meRes.body.data).toEqual(
        expect.objectContaining({
          id: user.id,
          username: user.username,
          role: 'GUEST',
        }),
      );

      // Verify persisted user and seeded sandbox data in DB
      const dbUser = await prisma.user.findUnique({
        where: { id: user.id },
        include: {
          posts: {
            include: {
              comments: true,
              likes: true,
            },
          },
          outgoingFollows: true,
          incomingFollows: true,
        },
      });

      expect(dbUser).not.toBeNull();
      expect(dbUser?.role).toBe('GUEST');
      expect(dbUser?.posts.length).toBeGreaterThan(0);

      const totalComments = dbUser!.posts.reduce(
        (sum, post) => sum + post.comments.length,
        0,
      );
      const totalLikes = dbUser!.posts.reduce(
        (sum, post) => sum + post.likes.length,
        0,
      );
      expect(totalComments).toBeGreaterThan(0);
      expect(totalLikes).toBeGreaterThan(0);

      expect(
        dbUser?.outgoingFollows.filter((f) => f.status === 'ACCEPTED').length,
      ).toBeGreaterThan(0);
      expect(
        dbUser?.incomingFollows.filter((f) => f.status === 'ACCEPTED').length,
      ).toBeGreaterThan(0);
      expect(
        dbUser?.incomingFollows.filter((f) => f.status === 'PENDING').length,
      ).toBeGreaterThan(0);
    });

    test('should create isolated guest accounts on concurrent requests', async () => {
      const [firstRes, secondRes] = await Promise.all([
        request(app).post('/api/auth/guest'),
        request(app).post('/api/auth/guest'),
      ]);

      expect(firstRes.status).toBe(201);
      expect(secondRes.status).toBe(201);
      expect(firstRes.body.data.id).not.toBe(secondRes.body.data.id);
      expect(firstRes.body.data.username).not.toBe(
        secondRes.body.data.username,
      );
    });
  });
});

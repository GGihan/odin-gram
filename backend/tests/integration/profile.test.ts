import {
  afterAll,
  afterEach,
  beforeEach,
  describe,
  expect,
  test,
  vitest,
} from 'vitest';
import { createAuthenticatedAgent } from '../helpers/auth-helper';
import { prisma } from '../../src/lib/prisma';
import type TestAgent from 'supertest/lib/agent';
import { cloudinaryService } from '../../src/services/cloudinary.service';
import type { UploadApiResponse } from 'cloudinary';
import { BadGatewayError } from '../../src/errors/app.error';
import request from 'supertest';
import app from '../../src/app';
import { generateGravatarUrl } from '../../src/lib/gravatar';

describe('Profile Routes Integration Tests', () => {
  let agent: TestAgent;
  let currentUser: Express.User;

  beforeEach(async () => {
    const setup = await createAuthenticatedAgent(
      {},
      {
        displayName: 'Old Name',
        bio: 'Old Bio',
        avatarUrl:
          'https://res.cloudinary.com/demo/image/upload/v1/old-avatar.jpg',
      },
    );
    agent = setup.agent;
    currentUser = setup.user;
  });

  afterEach(() => {
    vitest.restoreAllMocks();
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  describe('PATCH /api/profiles', () => {
    test('should update displayName and bio without wiping the existing avatarUrl', async () => {
      const res = await agent
        .patch('/api/profiles')
        .send({ displayName: 'New Name', bio: 'New Bio' });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.profile.displayName).toBe('New Name');
      expect(res.body.data.profile.bio).toBe('New Bio');

      expect(res.body.data.profile.avatarUrl).toBe(
        currentUser.profile?.avatarUrl,
      );
    });

    test('should update bio without changing displayName', async () => {
      const res = await agent.patch('/api/profiles').send({ bio: 'New Bio' });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.profile.bio).toBe('New Bio');
      expect(res.body.data.profile.displayName).toBe('Old Name');
    });
  });

  describe('PATCH /api/profiles/avatar', () => {
    test('should upload a new avatar and update avatarUrl in database', async () => {
      const fakeSecureUrl =
        'https://res.cloudinary.com/demo/image/upload/v2/new-avatar.jpg';

      const uploadSpy = vitest
        .spyOn(cloudinaryService, 'uploadUserAvatar')
        .mockResolvedValueOnce({
          secure_url: fakeSecureUrl,
        } as UploadApiResponse);

      const dummyImageBuffer = Buffer.from('fake-image-bytes');

      const res = await agent
        .patch('/api/profiles/avatar')
        .attach('avatar', dummyImageBuffer, 'avatar.png');

      expect(res.status).toBe(200);
      expect(uploadSpy).toHaveBeenCalledTimes(1);
      expect(uploadSpy).toHaveBeenCalledWith(
        expect.any(Buffer),
        currentUser.id,
      );
      expect(res.body.data.profile.avatarUrl).toBe(fakeSecureUrl);
      expect(res.body.data.profile.displayName).toBe('Old Name');

      const dbProfile = await prisma.profile.findUnique({
        where: { userId: currentUser.id },
      });
      expect(dbProfile?.avatarUrl).toBe(fakeSecureUrl);
    });

    test('should return 502 if Cloudinary upload fails and not alter database', async () => {
      vitest
        .spyOn(cloudinaryService, 'uploadUserAvatar')
        .mockRejectedValueOnce(new BadGatewayError('Image upload failed'));

      const dummyImageBuffer = Buffer.from('fake-image-bytes');

      const res = await agent
        .patch('/api/profiles/avatar')
        .attach('avatar', dummyImageBuffer, 'avatar.png');

      expect(res.status).toBe(502);
      expect(res.body.message).toMatch(/upload failed/i);

      const dbProfile = await prisma.profile.findUnique({
        where: { userId: currentUser.id },
      });
      expect(dbProfile?.avatarUrl).toBe(currentUser.profile?.avatarUrl);
    });
  });

  describe('DELETE /api/profiles/avatar', () => {
    test('should delete avatar from Cloudinary and reset avatarUrl to defaultAvatarUrl in DB', async () => {
      const deleteSpy = vitest
        .spyOn(cloudinaryService, 'deleteFromCloud')
        .mockResolvedValueOnce({ result: 'ok' });

      const initialProfile = await prisma.profile.findUnique({
        where: { userId: currentUser.id },
      });

      const publicId = cloudinaryService.getPublicIdFromUrl(
        initialProfile!.avatarUrl,
      );

      const expectedDefaultAvatarUrl = generateGravatarUrl(
        currentUser.username,
      );

      const res = await agent.delete('/api/profiles/avatar');

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.profile.avatarUrl).toBe(expectedDefaultAvatarUrl);
      expect(res.body.data.profile.displayName).toBe(
        currentUser.profile?.displayName,
      );

      expect(deleteSpy).toHaveBeenCalledTimes(1);
      expect(deleteSpy).toHaveBeenCalledWith(publicId);

      const dbProfile = await prisma.profile.findUnique({
        where: { userId: currentUser.id },
      });
      expect(dbProfile?.avatarUrl).toBe(expectedDefaultAvatarUrl);
    });

    test('should clear avatarUrl in DB even if Cloudinary deletion throws an error', async () => {
      const deleteSpy = vitest
        .spyOn(cloudinaryService, 'deleteFromCloud')
        .mockRejectedValueOnce(new Error('Cloudinary API unreachable'));

      const res = await agent.delete('/api/profiles/avatar');

      const expectedDefaultAvatarUrl = generateGravatarUrl(
        currentUser.username,
      );

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.profile.avatarUrl).toBe(expectedDefaultAvatarUrl);

      const dbProfile = await prisma.profile.findUnique({
        where: { userId: currentUser.id },
      });
      expect(dbProfile?.avatarUrl).toBe(expectedDefaultAvatarUrl);

      expect(deleteSpy).toHaveBeenCalledTimes(1);
    });

    test('should return 401 if request is unauthenticated', async () => {
      const deleteSpy = vitest.spyOn(cloudinaryService, 'deleteFromCloud');

      const res = await request(app).delete('/api/profiles/avatar');

      const expectedDefaultAvatarUrl = generateGravatarUrl(
        currentUser.username,
      );

      expect(res.status).toBe(401);
      expect(deleteSpy).not.toHaveBeenCalled();

      const dbProfile = await prisma.profile.findUnique({
        where: { userId: currentUser.id },
      });
      expect(dbProfile?.avatarUrl).not.toBe(expectedDefaultAvatarUrl);
    });
  });
});

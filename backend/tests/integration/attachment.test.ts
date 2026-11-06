import type TestAgent from 'supertest/lib/agent';
import { afterAll, afterEach, beforeEach, expect, test, vitest } from 'vitest';
import { describe } from 'vitest';
import { createAuthenticatedAgent } from '../helpers/auth-helper';
import { prisma } from '../../src/lib/prisma';
import { cloudinaryService } from '../../src/services/cloudinary.service';
import type { UploadApiResponse } from 'cloudinary';

describe('Attachment Routes Integration Tests', () => {
  let agentA: TestAgent;
  let agentB: TestAgent;
  let currentUser: Express.User;
  let userBob: Express.User;

  const dummyImageBuffer = Buffer.from(
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
    'base64',
  );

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

    // Mock Cloudinary upload to prevent external network calls during tests
    vitest.spyOn(cloudinaryService, 'uploadAttachment').mockResolvedValue({
      public_id: 'mock_attachment_public_id',
      secure_url:
        'https://res.cloudinary.com/test/image/upload/mock_attachment.png',
      bytes: dummyImageBuffer.length,
      resource_type: 'image',
    } as unknown as UploadApiResponse);
  });

  afterEach(() => {
    vitest.restoreAllMocks();
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  describe('POST /api/attachments', () => {
    test('should upload multiple attachments successfully with postId null and sequential order', async () => {
      const res = await agentA
        .post('/api/attachments')
        .attach('files', dummyImageBuffer, 'sample1.png')
        .attach('files', dummyImageBuffer, 'sample2.png');

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);

      const attachments = res.body.data;
      expect(Array.isArray(attachments)).toBe(true);
      expect(attachments).toHaveLength(2);

      expect(attachments[0]).toEqual(
        expect.objectContaining({
          id: expect.any(String),
          url: expect.stringMatching(/^https?:\/\//),
          fileType: 'IMAGE',
          order: 0,
          userId: currentUser.id,
          postId: null,
        }),
      );
      expect(attachments[1].order).toBe(1);

      const dbRecords = await prisma.attachment.findMany({
        where: { userId: currentUser.id },
        orderBy: { order: 'asc' },
      });
      expect(dbRecords).toHaveLength(2);
      expect(dbRecords[0].postId).toBeNull();
      expect(dbRecords[1].order).toBe(1);
    });

    test('should return 400 when no files are provided', async () => {
      const res = await agentA.post('/api/attachments');

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toMatch(/no files|at least one file/i);
    });

    test('should return 400 when an invalid file type is uploaded', async () => {
      const textFileBuffer = Buffer.from('plain text content');

      const res = await agentA
        .post('/api/attachments')
        .attach('files', textFileBuffer, 'document.txt');

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toMatch(/only image files are allowed/i);
    });

    test('should return 400 when file count exceeds limit of 4', async () => {
      const req = agentA.post('/api/attachments');

      for (let i = 0; i < 5; i++) {
        req.attach('files', dummyImageBuffer, `sample${i}.png`);
      }

      const res = await req;

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });
  });
});

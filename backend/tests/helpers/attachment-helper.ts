import type { Prisma } from '../../generated/prisma/client';
import { prisma } from '../../src/lib/prisma';

type AttachmentOverrides = Partial<Prisma.AttachmentUncheckedCreateInput>;

export const attachmentTestHelper = {
  async createAttachment(userId: string, overrides: AttachmentOverrides = {}) {
    return prisma.attachment.create({
      data: {
        url: 'https://res.cloudinary.com/test/image/upload/sample.png',
        fileType: 'IMAGE',
        size: 1024,
        order: 0,
        userId,
        postId: null,
        ...overrides,
      },
    });
  },
};

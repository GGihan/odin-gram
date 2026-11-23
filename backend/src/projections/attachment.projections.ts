import type { Prisma } from '../../generated/prisma/client';

export const attachmentBaseSelect = {
  id: true,
  url: true,
  userId: true,
  postId: true,
  fileType: true,
  size: true,
  order: true,
  createdAt: true,
} as const satisfies Prisma.AttachmentSelect;

export type Attachment = Prisma.AttachmentGetPayload<{
  select: typeof attachmentBaseSelect;
}>;

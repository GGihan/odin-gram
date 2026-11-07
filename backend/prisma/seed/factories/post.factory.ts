import { faker } from '@faker-js/faker/locale/en';
import { makeAttachmentNestedInputs } from './attachment.factory';
import type { Prisma } from '../../../generated/prisma/client';

export function makePostCreateInput(
  authorId: string,
  options?: {
    attachmentsCount?: number;
    overrides?: Partial<Prisma.PostCreateInput>;
  },
): Prisma.PostCreateInput {
  const title = faker.company.catchPhrase().slice(0, 50);
  const content = faker.lorem.paragraphs({ min: 1, max: 3 }).slice(0, 1000);
  const attachmentsCount =
    options?.attachmentsCount ?? faker.number.int({ min: 0, max: 3 });

  return {
    title,
    content,
    createdAt: faker.date.recent({ days: 30 }),
    author: {
      connect: { id: authorId },
    },
    attachments:
      attachmentsCount > 0
        ? {
            create: makeAttachmentNestedInputs(authorId, attachmentsCount),
          }
        : undefined,
    ...options?.overrides,
  };
}

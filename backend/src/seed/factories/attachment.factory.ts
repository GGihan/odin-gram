import { faker } from '@faker-js/faker/locale/en';
import type { Prisma } from '../../../generated/prisma/client';

export function makeAttachmentNestedInputs(
  userId: string,
  count: number = 2,
): Prisma.AttachmentCreateWithoutPostInput[] {
  const mimeTypes = ['image/jpeg', 'image/png', 'image/webp'];

  return Array.from({ length: count }, (_, idx) => ({
    url: faker.image.urlPicsumPhotos({
      width: 1200,
      height: 1200,
      grayscale: false,
      blur: 0,
    }),
    fileType: faker.helpers.arrayElement(mimeTypes),
    size: faker.number.int({ min: 50_000, max: 5_000_000 }),
    order: idx, // satisfies @@unique([postId, order])
    user: {
      connect: { id: userId },
    },
  }));
}

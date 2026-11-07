import { faker } from '@faker-js/faker/locale/en';
import type { Prisma } from '../../../generated/prisma/client';

export function makeCommentUncheckedInput(
  postId: string,
  authorId: string,
  overrides?: Partial<Prisma.CommentUncheckedCreateInput>,
): Prisma.CommentUncheckedCreateInput {
  return {
    postId,
    authorId,
    content: faker.lorem.paragraph().slice(0, 500),
    createdAt: faker.date.recent({ days: 10 }),
    ...overrides,
  };
}

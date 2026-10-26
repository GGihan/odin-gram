import type { Prisma } from '../../generated/prisma/client';
import { prisma } from '../../src/lib/prisma';
import type { CreatePostInput } from '../../src/schemas/post.schema';

type PostOverrides = Partial<Prisma.PostUncheckedCreateInput>;

const DEFAULT_POST = {
  title: 'test title',
  content: 'test content',
};

export const postTestHelper = {
  async createPost(authorId: string, overrides: PostOverrides = {}) {
    const postData: CreatePostInput = {
      ...DEFAULT_POST,
      ...overrides,
    };

    return await prisma.post.create({
      data: {
        ...postData,
        author: { connect: { id: authorId } },
      },
    });
  },
};

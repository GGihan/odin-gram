import type { Prisma } from '../../generated/prisma/client';
import { prisma } from '../../src/lib/prisma';
import type { CreatePostRawInput } from '../../src/schemas/post.schema';

type PostOverrides = Partial<Prisma.PostUncheckedCreateInput>;

const DEFAULT_POST = {
  title: 'test title',
  content: 'test content',
};

export const postTestHelper = {
  async createPost(authorId: string, overrides: PostOverrides = {}) {
    const postData: CreatePostRawInput = {
      ...DEFAULT_POST,
      ...overrides,
    };

    return await prisma.post.create({
      data: {
        ...postData,
        authorId,
      },
    });
  },
};

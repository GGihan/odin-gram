import { prisma } from '../../src/lib/prisma';
import type { CreatePostInput } from '../../src/schemas/post.schema';

const DEFAULT_POST: CreatePostInput = {
  title: 'test title',
  content: 'test content',
};

export const postTestHelper = {
  async createPost(authorId: string, overrides: Partial<CreatePostInput> = {}) {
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

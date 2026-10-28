import type { Prisma } from '../../generated/prisma/client';
import { prisma } from '../../src/lib/prisma';
import type { CreateCommentInput } from '../../src/schemas/comment.schema';

type CommentOverrides = Partial<Prisma.CommentUncheckedCreateInput>;

const DEFAULT_COMMENT = {
  content: 'test content',
};

export const commentTestHelper = {
  async createComment(
    authorId: string,
    postId: string,
    overrides: CommentOverrides = {},
  ) {
    const commentData: CreateCommentInput = {
      ...DEFAULT_COMMENT,
      ...overrides,
    };

    return await prisma.comment.create({
      data: {
        ...commentData,
        authorId,
        postId,
      },
    });
  },
};

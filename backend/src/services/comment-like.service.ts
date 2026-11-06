import { NotFoundError } from '../errors/app.error';
import { prisma } from '../lib/prisma';

export const commentLikeService = {
  async likeComment(userId: string, commentId: string) {
    const comment = await prisma.comment.findUnique({
      where: { id: commentId },
      select: {
        id: true,
      },
    });

    if (!comment) {
      throw new NotFoundError('Comment not found');
    }

    await prisma.commentLike.upsert({
      where: {
        userId_commentId: {
          userId,
          commentId,
        },
      },
      create: {
        userId,
        commentId,
      },
      update: {},
    });
  },

  async unlikeComment(userId: string, commentId: string) {
    const comment = await prisma.comment.findUnique({
      where: { id: commentId },
      select: {
        id: true,
      },
    });

    if (!comment) {
      throw new NotFoundError('Comment not found');
    }

    await prisma.commentLike.deleteMany({
      where: {
        commentId,
        userId,
      },
    });
  },
};

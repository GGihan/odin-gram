import { NotFoundError } from '../errors/app.error';
import { prisma } from '../lib/prisma';

export const postLikeService = {
  async likePost(userId: string, postId: string) {
    const post = await prisma.post.findUnique({
      where: { id: postId },
      select: {
        id: true,
      },
    });

    if (!post) {
      throw new NotFoundError('Post not found');
    }

    await prisma.postLike.upsert({
      where: {
        userId_postId: {
          userId,
          postId,
        },
      },
      create: {
        userId,
        postId,
      },
      update: {},
    });
  },

  async unlikePost(userId: string, postId: string) {
    const post = await prisma.post.findUnique({
      where: { id: postId },
      select: {
        id: true,
      },
    });

    if (!post) {
      throw new NotFoundError('Post not found');
    }

    await prisma.postLike.deleteMany({
      where: {
        postId,
        userId,
      },
    });
  },
};

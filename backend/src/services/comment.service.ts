import { NotFoundError } from '../errors/app.error';
import { prisma } from '../lib/prisma';
import type { CreateCommentInput } from '../schemas/comment.schema';

export const commentService = {
  async createComment(
    userId: string,
    postId: string,
    data: CreateCommentInput,
  ) {
    const post = await prisma.post.findUnique({
      where: { id: postId },
    });

    if (!post) {
      throw new NotFoundError('Post not found');
    }

    const newComment = await prisma.comment.create({
      data: {
        ...data,
        authorId: userId,
        postId,
      },
    });

    return newComment;
  },
};

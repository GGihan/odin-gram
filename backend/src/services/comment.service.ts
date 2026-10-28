import { ForbiddenError, NotFoundError } from '../errors/app.error';
import { prisma } from '../lib/prisma';
import {
  commentCardSelect,
  type CommentCard,
} from '../projections/comment.projections';
import type {
  CreateCommentInput,
  UpdateCommentInput,
} from '../schemas/comment.schema';

export const commentService = {
  async createComment(
    userId: string,
    postId: string,
    data: CreateCommentInput,
  ): Promise<CommentCard> {
    const post = await prisma.post.findUnique({
      where: { id: postId },
      select: { id: true },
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
      select: commentCardSelect,
    });

    return newComment;
  },

  async getPostComments(postId: string): Promise<CommentCard[]> {
    const post = await prisma.post.findUnique({
      where: { id: postId },
      select: { id: true },
    });

    if (!post) {
      throw new NotFoundError('Post not found');
    }

    const comments = await prisma.comment.findMany({
      where: {
        postId,
      },
      select: commentCardSelect,
      orderBy: { createdAt: 'desc' },
    });

    return comments;
  },

  async updateComment(
    userId: string,
    commentId: string,
    data: UpdateCommentInput,
  ): Promise<CommentCard> {
    const comment = await prisma.comment.findUnique({
      where: { id: commentId },
      select: { authorId: true },
    });

    if (!comment) {
      throw new NotFoundError('Comment not found');
    }

    if (comment.authorId !== userId) {
      throw new ForbiddenError('You are not authorized to edit this comment');
    }

    return prisma.comment.update({
      where: {
        id: commentId,
      },
      data,
      select: commentCardSelect,
    });
  },

  async deleteComment(userId: string, commentId: string) {
    const comment = await prisma.comment.findUnique({
      where: { id: commentId },
      select: { authorId: true },
    });

    if (!comment) {
      throw new NotFoundError('Comment not found');
    }

    if (comment.authorId !== userId) {
      throw new ForbiddenError('You are not authorized to delete this comment');
    }

    await prisma.comment.delete({
      where: { id: commentId },
    });
  },
};

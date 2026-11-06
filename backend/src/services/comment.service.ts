import { buildViewerContext } from '../context/build-context';
import { ForbiddenError, NotFoundError } from '../errors/app.error';
import { paginate } from '../helpers/pagination-helpers';
import { prisma } from '../lib/prisma';
import {
  commentCardSelect,
  type CommentCard,
} from '../projections/comment.projections';
import type {
  CreateCommentInput,
  GetPostCommentsQuery,
  UpdateCommentInput,
} from '../schemas/comment.schema';
import type { ServiceResult } from '../types/service.types';

export const commentService = {
  async createComment(
    userId: string,
    postId: string,
    data: CreateCommentInput,
  ): Promise<ServiceResult<CommentCard>> {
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

    return { data: newComment };
  },

  async getPostComments(
    userId: string,
    postId: string,
    query: GetPostCommentsQuery,
  ): Promise<ServiceResult<CommentCard[]>> {
    const { limit, cursor } = query;

    const post = await prisma.post.findUnique({
      where: { id: postId },
      select: { id: true },
    });

    if (!post) {
      throw new NotFoundError('Post not found');
    }

    const result = await prisma.comment.findMany({
      where: {
        postId,
      },
      select: commentCardSelect,
      take: limit + 1,
      skip: cursor ? 1 : 0,
      cursor: cursor
        ? {
            id: cursor,
          }
        : undefined,
      orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
    });

    const { items, hasMore, nextCursor } = paginate({
      result,
      limit,
      cursorKey: 'id',
    });

    const context = await buildViewerContext({
      viewerId: userId,
      userIds: items.map((comment) => comment.authorId),
      commentIds: items.map((comment) => comment.id),
    });

    return {
      data: items,
      pagination: {
        hasMore,
        nextCursor,
      },
      context,
    };
  },

  async updateComment(
    userId: string,
    commentId: string,
    data: UpdateCommentInput,
  ): Promise<ServiceResult<CommentCard>> {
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

    const updatedComment = await prisma.comment.update({
      where: {
        id: commentId,
      },
      data,
      select: commentCardSelect,
    });

    return { data: updatedComment };
  },

  async deleteComment(userId: string, commentId: string) {
    const comment = await prisma.comment.findUnique({
      where: { id: commentId },
      select: {
        authorId: true,
        post: {
          select: {
            authorId: true,
          },
        },
      },
    });

    if (!comment) {
      throw new NotFoundError('Comment not found');
    }

    const isCommentAuthor = comment.authorId === userId;
    const isPostAuthor = comment.post.authorId === userId;

    if (!isCommentAuthor && !isPostAuthor) {
      throw new ForbiddenError('You are not authorized to delete this comment');
    }

    await prisma.comment.delete({
      where: { id: commentId },
    });
  },
};

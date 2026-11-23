import { buildViewerContext } from '../context/build-context';
import { extractPostContextIds } from '../context/context.extractors';
import { ForbiddenError, NotFoundError } from '../errors/app.error';
import { paginate } from '../helpers/pagination-helpers';
import { prisma } from '../lib/prisma';
import { postCardSelect, type PostCard } from '../projections/post.projections';
import type {
  CreatePostInput,
  GetFeedQuery,
  UpdatePostInput,
} from '../schemas/post.schema';
import type { GetUserPostsQuery } from '../schemas/user.schema';
import type { ServiceResult } from '../types/service.types';
import { cloudinaryService } from './cloudinary.service';
import { followService } from './follow.service';

export const postService = {
  async createPost(
    userId: string,
    data: CreatePostInput,
  ): Promise<ServiceResult<PostCard>> {
    const newPost = await prisma.$transaction(async (tx) => {
      const created = await tx.post.create({
        data: {
          title: data.title,
          content: data.content,
          authorId: userId,
        },
        select: { id: true },
      });

      if (data.attachmentIds && data.attachmentIds.length > 0) {
        await Promise.all(
          data.attachmentIds.map((id, index) =>
            tx.attachment.update({
              where: { id, userId, postId: null },
              data: { postId: created.id, order: index },
            }),
          ),
        );
      }

      return tx.post.findUniqueOrThrow({
        where: { id: created.id },
        select: postCardSelect,
      });
    });

    return { data: newPost };
  },

  async getFeed(
    userId: string,
    query: GetFeedQuery,
  ): Promise<ServiceResult<PostCard[]>> {
    const { limit, cursor } = query;
    const followedUserIds = await followService.getFollowedUserIds(userId);
    followedUserIds.push(userId);

    const result = await prisma.post.findMany({
      where: {
        authorId: {
          in: followedUserIds,
        },
      },
      select: postCardSelect,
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

    const { userIds, postIds, commentIds } = extractPostContextIds(items);

    const context = await buildViewerContext({
      viewerId: userId,
      userIds,
      postIds,
      commentIds,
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

  async getPostById(
    userId: string,
    postId: string,
  ): Promise<ServiceResult<PostCard>> {
    const post = await prisma.post.findUnique({
      where: {
        id: postId,
      },
      select: postCardSelect,
    });

    if (!post) {
      throw new NotFoundError('Post not found');
    }

    const { userIds, postIds, commentIds } = extractPostContextIds([post]);

    const context = await buildViewerContext({
      viewerId: userId,
      userIds,
      postIds,
      commentIds,
    });

    return {
      data: post,
      context,
    };
  },

  async getUserPosts(
    viewerId: string,
    targetUserId: string,
    query: GetUserPostsQuery,
  ): Promise<ServiceResult<PostCard[]>> {
    const { limit, cursor } = query;

    const result = await prisma.post.findMany({
      where: {
        authorId: targetUserId,
      },
      select: postCardSelect,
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

    const { userIds, postIds, commentIds } = extractPostContextIds(items);

    const context = await buildViewerContext({
      viewerId,
      userIds,
      postIds,
      commentIds,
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

  async updatePost(
    userId: string,
    postId: string,
    data: UpdatePostInput,
  ): Promise<ServiceResult<PostCard>> {
    const post = await prisma.post.findUnique({
      where: {
        id: postId,
      },
      select: {
        authorId: true,
      },
    });

    if (!post) {
      throw new NotFoundError('Post not found');
    }

    if (post.authorId !== userId) {
      throw new ForbiddenError('You are not authorized to edit this post');
    }

    const updatedPost = await prisma.post.update({
      where: {
        id: postId,
      },
      data,
      select: postCardSelect,
    });

    return { data: updatedPost };
  },

  async deletePost(userId: string, postId: string) {
    const post = await prisma.post.findUnique({
      where: { id: postId },
      select: {
        authorId: true,
        attachments: {
          select: {
            id: true,
            url: true,
          },
        },
      },
    });

    if (!post) {
      throw new NotFoundError('Post not found');
    }

    if (post.authorId !== userId) {
      throw new ForbiddenError('You are not authorized to delete this post');
    }

    if (post.attachments.length > 0) {
      const publicIds = post.attachments
        .map((attachment) =>
          cloudinaryService.getPublicIdFromUrl(attachment.url),
        )
        .filter((id): id is string => Boolean(id));
      await Promise.allSettled(
        publicIds.map((id) => cloudinaryService.deleteFromCloud(id)),
      );
    }

    await prisma.post.delete({
      where: { id: postId },
    });
  },
};

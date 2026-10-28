import { ForbiddenError, NotFoundError } from '../errors/app.error';
import { prisma } from '../lib/prisma';
import { postCardSelect, type PostCard } from '../projections/post.projections';
import type { CreatePostInput, UpdatePostInput } from '../schemas/post.schema';
import { followService } from './follow.service';

export const postService = {
  async createPost(userId: string, data: CreatePostInput): Promise<PostCard> {
    const newPost = await prisma.post.create({
      data: {
        ...data,
        authorId: userId,
      },
      select: postCardSelect,
    });

    return newPost;
  },

  async getFeed(userId: string): Promise<PostCard[]> {
    const followingUserIds = await followService.getFollowingUserIds(userId);
    followingUserIds.push(userId);

    const feedPosts = await prisma.post.findMany({
      where: {
        authorId: {
          in: followingUserIds,
        },
      },
      select: postCardSelect,
      orderBy: { createdAt: 'desc' },
    });

    return feedPosts;
  },

  async getPostById(postId: string): Promise<PostCard> {
    const post = await prisma.post.findUnique({
      where: {
        id: postId,
      },
      select: postCardSelect,
    });

    if (!post) {
      throw new NotFoundError('Post not found');
    }

    return post;
  },

  async getUserPosts(userId: string) {
    const posts = await prisma.post.findMany({
      where: {
        authorId: userId,
      },
      select: postCardSelect,
      orderBy: {
        createdAt: 'desc',
      },
    });

    return posts;
  },

  async updatePost(userId: string, postId: string, data: UpdatePostInput) {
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

    return prisma.post.update({
      where: {
        id: postId,
      },
      data,
      select: postCardSelect,
    });
  },

  async deletePost(userId: string, postId: string) {
    const post = await prisma.post.findUnique({
      where: { id: postId },
      select: { authorId: true },
    });

    if (!post) {
      throw new NotFoundError('Post not found');
    }

    if (post.authorId !== userId) {
      throw new ForbiddenError('You are not authorized to delete this post');
    }

    await prisma.post.delete({
      where: { id: postId },
    });
  },
};

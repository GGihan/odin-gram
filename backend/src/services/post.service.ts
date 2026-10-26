import { NotFoundError } from '../errors/app.error';
import { prisma } from '../lib/prisma';
import { postCardSelect, type PostCard } from '../projections/post.projections';
import type { CreatePostInput } from '../schemas/post.schema';

export const postService = {
  async createPost(userId: string, data: CreatePostInput) {
    const newPost = await prisma.post.create({
      data: {
        ...data,
        authorId: userId,
      },
    });

    return newPost;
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
};

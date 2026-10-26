import { prisma } from '../lib/prisma';
import type { CreatePostInput } from '../schemas/post.schema';

export const postService = {
  async createPost(userId: string, data: CreatePostInput) {
    const newPost = prisma.post.create({
      data: {
        ...data,
        authorId: userId,
      },
    });

    return newPost;
  },
};

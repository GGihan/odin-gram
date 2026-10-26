import type { RequestHandler } from 'express';
import type { CreatePostInput } from '../schemas/post.schema';
import { postService } from '../services/post.service';

export const createPost: RequestHandler = async (req, res) => {
  const userId = req.user!.id;
  const data = req.body as CreatePostInput;

  const post = await postService.createPost(userId, data);

  res.status(201).json({
    success: true,
    data: {
      post,
    },
  });
};

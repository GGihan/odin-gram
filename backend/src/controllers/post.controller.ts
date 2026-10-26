import type { RequestHandler } from 'express';
import type {
  CreatePostInput,
  GetPostByIdParams,
} from '../schemas/post.schema';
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

export const getFeed: RequestHandler = async (req, res) => {
  const userId = req.user!.id;

  const feedPosts = await postService.getFeed(userId);

  res.json({
    success: true,
    data: {
      posts: feedPosts,
    },
  });
};

export const getPostById: RequestHandler = async (req, res) => {
  const { postId: targetPostId } = req.params as GetPostByIdParams;

  const targetPost = await postService.getPostById(targetPostId);

  res.json({
    success: true,
    data: {
      post: targetPost,
    },
  });
};

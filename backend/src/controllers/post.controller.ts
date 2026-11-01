import type { RequestHandler } from 'express';
import type {
  CreatePostInput,
  DeletePostParams,
  GetFeedQuery,
  GetPostByIdParams,
  UpdatePostInput,
  UpdatePostParams,
} from '../schemas/post.schema';
import { postService } from '../services/post.service';
import type {
  GetUserPostsParams,
  GetUserPostsQuery,
} from '../schemas/user.schema';

export const createPost: RequestHandler = async (req, res) => {
  const userId = req.user!.id;
  const data = req.body as CreatePostInput;

  const post = await postService.createPost(userId, data);

  return res.status(201).json({
    success: true,
    data: {
      post,
    },
  });
};

export const getFeed: RequestHandler = async (req, res) => {
  const userId = req.user!.id;
  const query = req.query as unknown as GetFeedQuery;

  const { items, pagination } = await postService.getFeed(userId, query);

  return res.json({
    success: true,
    data: {
      posts: items,
      pagination,
    },
  });
};

export const getPostById: RequestHandler = async (req, res) => {
  const { postId: targetPostId } = req.params as GetPostByIdParams;

  const targetPost = await postService.getPostById(targetPostId);

  return res.json({
    success: true,
    data: {
      post: targetPost,
    },
  });
};

export const getUserPosts: RequestHandler = async (req, res) => {
  const { userId: targetUserId } = req.params as GetUserPostsParams;
  const query = req.query as unknown as GetUserPostsQuery;

  const { items, pagination } = await postService.getUserPosts(
    targetUserId,
    query,
  );

  return res.json({
    success: true,
    data: {
      posts: items,
      pagination,
    },
  });
};

export const updatePost: RequestHandler = async (req, res) => {
  const userId = req.user!.id;
  const { postId } = req.params as UpdatePostParams;
  const updateData = req.body as UpdatePostInput;

  const updatedPost = await postService.updatePost(userId, postId, updateData);

  return res.json({
    success: true,
    data: {
      post: updatedPost,
    },
  });
};

export const deletePost: RequestHandler = async (req, res) => {
  const userId = req.user!.id;
  const { postId } = req.params as DeletePostParams;

  await postService.deletePost(userId, postId);

  return res.json({
    success: true,
    message: 'Post deleted successfully',
  });
};

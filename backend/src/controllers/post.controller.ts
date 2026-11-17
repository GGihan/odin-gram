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

  const { data: newPost } = await postService.createPost(userId, data);

  return res.status(201).json({
    success: true,
    data: newPost,
  });
};

export const getFeed: RequestHandler = async (req, res) => {
  const userId = req.user!.id;
  const query = req.query as unknown as GetFeedQuery;

  const { data, pagination, context } = await postService.getFeed(
    userId,
    query,
  );

  return res.json({
    success: true,
    data,
    pagination,
    context,
  });
};

export const getPostById: RequestHandler = async (req, res) => {
  const userId = req.user!.id;
  const { postId: targetPostId } = req.params as GetPostByIdParams;

  const { data, context } = await postService.getPostById(userId, targetPostId);

  return res.json({
    success: true,
    data,
    context,
  });
};

export const getUserPosts: RequestHandler = async (req, res) => {
  const viewerId = req.user!.id;
  const { userId: targetUserId } = req.params as GetUserPostsParams;
  const query = req.query as unknown as GetUserPostsQuery;

  const { data, pagination, context } = await postService.getUserPosts(
    viewerId,
    targetUserId,
    query,
  );

  return res.json({
    success: true,
    data,
    pagination,
    context,
  });
};

export const updatePost: RequestHandler = async (req, res) => {
  const userId = req.user!.id;
  const { postId } = req.params as UpdatePostParams;
  const updateData = req.body as UpdatePostInput;

  const { data } = await postService.updatePost(userId, postId, updateData);

  return res.json({
    success: true,
    data,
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

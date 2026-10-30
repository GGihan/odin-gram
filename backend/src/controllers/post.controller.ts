import type { RequestHandler } from 'express';
import type {
  CreatePostInput,
  DeletePostParams,
  GetPostByIdParams,
  UpdatePostInput,
  UpdatePostParams,
} from '../schemas/post.schema';
import { postService } from '../services/post.service';
import type { GetUserPostsParams } from '../schemas/user.schema';
import type { TypedHandler } from '../types/express';

export const createPost: TypedHandler<{
  reqBody: CreatePostInput;
}> = async (req, res) => {
  const userId = req.user!.id;
  const data = req.body;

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

export const getPostById: TypedHandler<{
  params: GetPostByIdParams;
}> = async (req, res) => {
  const { postId: targetPostId } = req.params;

  const targetPost = await postService.getPostById(targetPostId);

  res.json({
    success: true,
    data: {
      post: targetPost,
    },
  });
};

export const getUserPosts: TypedHandler<{
  params: GetUserPostsParams;
}> = async (req, res) => {
  const { userId: targetUserId } = req.params;

  const posts = await postService.getUserPosts(targetUserId);

  res.json({
    success: true,
    data: {
      posts,
    },
  });
};

export const updatePost: TypedHandler<{
  params: UpdatePostParams;
  reqBody: UpdatePostInput;
}> = async (req, res) => {
  const userId = req.user!.id;
  const { postId } = req.params;
  const updateData = req.body;

  const updatedPost = await postService.updatePost(userId, postId, updateData);

  res.json({
    success: true,
    data: {
      post: updatedPost,
    },
  });
};

export const deletePost: TypedHandler<{
  params: DeletePostParams;
}> = async (req, res) => {
  const userId = req.user!.id;
  const { postId } = req.params;

  await postService.deletePost(userId, postId);

  res.json({
    success: true,
    message: 'Post deleted successfully',
  });
};

import type { RequestHandler } from 'express';
import type { LikePostParams } from '../schemas/post.schema';
import { postLikeService } from '../services/post-like.service';

export const likePost: RequestHandler = async (req, res) => {
  const userId = req.user!.id;
  const { postId } = req.params as LikePostParams;

  await postLikeService.likePost(userId, postId);

  return res.json({
    success: true,
    message: 'Post liked successfully',
  });
};

export const unlikePost: RequestHandler = async (req, res) => {
  const userId = req.user!.id;
  const { postId } = req.params as LikePostParams;

  await postLikeService.unlikePost(userId, postId);

  return res.json({
    success: true,
    message: 'Post unliked successfully',
  });
};

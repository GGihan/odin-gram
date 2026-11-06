import type { RequestHandler } from 'express';
import type { LikeCommentParams } from '../schemas/comment.schema';
import { commentLikeService } from '../services/comment-like.service';

export const likeComment: RequestHandler = async (req, res) => {
  const userId = req.user!.id;
  const { commentId } = req.params as LikeCommentParams;

  await commentLikeService.likeComment(userId, commentId);

  return res.json({
    success: true,
    message: 'Comment liked successfully',
  });
};

export const unlikeComment: RequestHandler = async (req, res) => {
  const userId = req.user!.id;
  const { commentId } = req.params as LikeCommentParams;

  await commentLikeService.unlikeComment(userId, commentId);

  return res.json({
    success: true,
    message: 'Comment unliked successfully',
  });
};

import type { RequestHandler } from 'express';
import type {
  CreateCommentInput,
  CreateCommentParams,
  DeleteCommentParams,
  GetPostCommentsParams,
  GetPostCommentsQuery,
  UpdateCommentInput,
  UpdateCommentParams,
} from '../schemas/comment.schema';
import { commentService } from '../services/comment.service';

export const createComment: RequestHandler = async (req, res) => {
  const userId = req.user!.id;
  const { postId } = req.params as CreateCommentParams;
  const data = req.body as CreateCommentInput;

  const comment = await commentService.createComment(userId, postId, data);

  res.status(201).json({
    success: true,
    data: {
      comment,
    },
  });
};

export const getPostComments: RequestHandler = async (req, res) => {
  const { postId } = req.params as GetPostCommentsParams;
  const query = req.query as unknown as GetPostCommentsQuery;

  const { items, pagination } = await commentService.getPostComments(
    postId,
    query,
  );

  return res.json({
    success: true,
    data: {
      comments: items,
      pagination,
    },
  });
};

export const updateComment: RequestHandler = async (req, res) => {
  const userId = req.user!.id;
  const { commentId } = req.params as UpdateCommentParams;
  const updateData = req.body as UpdateCommentInput;

  const updatedComment = await commentService.updateComment(
    userId,
    commentId,
    updateData,
  );

  return res.json({
    success: true,
    data: {
      comment: updatedComment,
    },
  });
};

export const deleteComment: RequestHandler = async (req, res) => {
  const userId = req.user!.id;
  const { commentId } = req.params as DeleteCommentParams;

  await commentService.deleteComment(userId, commentId);

  return res.json({
    success: true,
    message: 'Comment deleted successfully',
  });
};

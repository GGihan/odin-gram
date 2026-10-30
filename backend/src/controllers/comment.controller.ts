import type {
  CreateCommentInput,
  CreateCommentParams,
  DeleteCommentParams,
  GetPostCommentsParams,
  UpdateCommentInput,
  UpdateCommentParams,
} from '../schemas/comment.schema';
import { commentService } from '../services/comment.service';
import type { TypedHandler } from '../types/express';

export const createComment: TypedHandler<{
  params: CreateCommentParams;
  reqBody: CreateCommentInput;
}> = async (req, res) => {
  const userId = req.user!.id;
  const { postId } = req.params;
  const data = req.body;

  const comment = await commentService.createComment(userId, postId, data);

  res.status(201).json({
    success: true,
    data: {
      comment,
    },
  });
};

export const getPostComments: TypedHandler<{
  params: GetPostCommentsParams;
}> = async (req, res) => {
  const { postId } = req.params;

  const comments = await commentService.getPostComments(postId);

  res.json({
    success: true,
    data: {
      comments,
    },
  });
};

export const updateComment: TypedHandler<{
  params: UpdateCommentParams;
  reqBody: UpdateCommentInput;
}> = async (req, res) => {
  const userId = req.user!.id;
  const { commentId } = req.params;
  const updateData = req.body;

  const updatedComment = await commentService.updateComment(
    userId,
    commentId,
    updateData,
  );

  res.json({
    success: true,
    data: {
      comment: updatedComment,
    },
  });
};

export const deleteComment: TypedHandler<{
  params: DeleteCommentParams;
}> = async (req, res) => {
  const userId = req.user!.id;
  const { commentId } = req.params;

  await commentService.deleteComment(userId, commentId);

  res.json({
    success: true,
    message: 'Comment deleted successfully',
  });
};

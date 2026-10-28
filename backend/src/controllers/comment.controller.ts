import type { RequestHandler } from 'express';
import type {
  CreateCommentInput,
  CreateCommentParams,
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

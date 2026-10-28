import { Router } from 'express';
import { handleValidation } from '../middleware/handle-validation';
import {
  createCommentSchema,
  deleteCommentSchema,
  getPostCommentsSchema,
  updateCommentSchema,
} from '../schemas/comment.schema';
import {
  createComment,
  deleteComment,
  getPostComments,
  updateComment,
} from '../controllers/comment.controller';

// mergeParams: true allows access to req.params.postId from parent router
export const postCommentRouter = Router({ mergeParams: true });

postCommentRouter.post(
  '/',
  handleValidation(createCommentSchema),
  createComment,
);

postCommentRouter.get(
  '/',
  handleValidation(getPostCommentsSchema),
  getPostComments,
);

export const commentRouter = Router();

commentRouter.patch(
  '/:commentId',
  handleValidation(updateCommentSchema),
  updateComment,
);

commentRouter.delete(
  '/:commentId',
  handleValidation(deleteCommentSchema),
  deleteComment,
);

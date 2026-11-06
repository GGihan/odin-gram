import { Router } from 'express';
import { handleValidation } from '../middleware/handle-validation';
import {
  createCommentSchema,
  deleteCommentSchema,
  getPostCommentsSchema,
  likeCommentSchema,
  updateCommentSchema,
} from '../schemas/comment.schema';
import {
  createComment,
  deleteComment,
  getPostComments,
  updateComment,
} from '../controllers/comment.controller';
import { requireAuth } from '../middleware/auth-guards';
import {
  likeComment,
  unlikeComment,
} from '../controllers/comment-like.controller';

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

commentRouter.use(requireAuth);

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

commentRouter.post(
  '/:commentId/likes',
  handleValidation(likeCommentSchema),
  likeComment,
);

commentRouter.delete(
  '/:commentId/likes',
  handleValidation(likeCommentSchema),
  unlikeComment,
);

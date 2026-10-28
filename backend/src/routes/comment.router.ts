import { Router } from 'express';
import { handleValidation } from '../middleware/handle-validation';
import { createCommentSchema } from '../schemas/comment.schema';
import { createComment } from '../controllers/comment.controller';

// mergeParams: true allows access to req.params.postId from parent router
const commentRouter = Router({ mergeParams: true });

commentRouter.post('/', handleValidation(createCommentSchema), createComment);

// commentRouter.delete(
//   '/:commentId',
//   handleValidation(deleteCommentSchema),
//   deleteComment,
// );

export default commentRouter;

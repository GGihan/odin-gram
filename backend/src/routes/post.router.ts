import { Router } from 'express';
import { requireAuth } from '../middleware/auth-guards';
import { handleValidation } from '../middleware/handle-validation';
import {
  createPostSchema,
  deletePostSchema,
  getFeedSchema,
  getPostByIdSchema,
  updatePostSchema,
} from '../schemas/post.schema';
import {
  createPost,
  deletePost,
  getFeed,
  getPostById,
  updatePost,
} from '../controllers/post.controller';
import { postCommentRouter } from './comment.router';

const postRouter = Router();

postRouter.use(requireAuth);

postRouter.post('/', handleValidation(createPostSchema), createPost);

postRouter.get('/feed', handleValidation(getFeedSchema), getFeed);

postRouter.get('/:postId', handleValidation(getPostByIdSchema), getPostById);

postRouter.patch('/:postId', handleValidation(updatePostSchema), updatePost);

postRouter.delete('/:postId', handleValidation(deletePostSchema), deletePost);

postRouter.use('/:postId/comments', postCommentRouter);

export default postRouter;

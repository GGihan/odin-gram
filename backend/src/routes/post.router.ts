import { Router } from 'express';
import { requireAuth } from '../middleware/auth-guards';
import { handleValidation } from '../middleware/handle-validation';
import { createPostSchema, getPostByIdSchema } from '../schemas/post.schema';
import { createPost, getPostById } from '../controllers/post.controller';

const postRouter = Router();

postRouter.use(requireAuth);

postRouter.post('/', handleValidation(createPostSchema), createPost);

postRouter.get('/:postId', handleValidation(getPostByIdSchema), getPostById);

export default postRouter;

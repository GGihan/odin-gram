import { Router } from 'express';
import { requireAuth } from '../middleware/auth-guards';
import { handleValidation } from '../middleware/handle-validation';
import { createPostSchema } from '../schemas/post.schema';
import { createPost } from '../controllers/post.controller';

const postRouter = Router();

postRouter.use(requireAuth);

postRouter.post('/', handleValidation(createPostSchema), createPost);

export default postRouter;

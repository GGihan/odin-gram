import { Router } from 'express';
import { requireAuth } from '../middleware/auth-guards';
import { handleValidation } from '../middleware/handle-validation';
import {
  getUserPostsSchema,
  getUserSchema,
  searchUserSchema,
} from '../schemas/user.schema';
import { getUser, searchUser } from '../controllers/user.controller';
import { getUserPosts } from '../controllers/post.controller';

const userRouter = Router();

userRouter.use(requireAuth);

userRouter.get('/', handleValidation(searchUserSchema), searchUser);

userRouter.get('/:userId', handleValidation(getUserSchema), getUser);

userRouter.get(
  '/:userId/posts',
  handleValidation(getUserPostsSchema),
  getUserPosts,
);

export default userRouter;

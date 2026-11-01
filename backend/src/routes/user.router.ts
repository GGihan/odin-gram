import { Router } from 'express';
import { requireAuth } from '../middleware/auth-guards';
import { handleValidation } from '../middleware/handle-validation';
import {
  getFollowersSchema,
  getFollowingSchema,
  getUserPostsSchema,
  getUserSchema,
  searchUserSchema,
} from '../schemas/user.schema';
import { getUser, searchUser } from '../controllers/user.controller';
import { getUserPosts } from '../controllers/post.controller';
import { getFollowers, getFollowing } from '../controllers/user.controller';

const userRouter = Router();

userRouter.use(requireAuth);

userRouter.get('/', handleValidation(searchUserSchema), searchUser);

userRouter.get('/:userId', handleValidation(getUserSchema), getUser);

userRouter.get(
  '/:userId/posts',
  handleValidation(getUserPostsSchema),
  getUserPosts,
);

userRouter.get(
  '/:userId/followers',
  handleValidation(getFollowersSchema),
  getFollowers,
);

userRouter.get(
  '/:userId/following',
  handleValidation(getFollowingSchema),
  getFollowing,
);

export default userRouter;

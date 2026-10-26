import { Router } from 'express';
import { requireAuth } from '../middleware/auth-guards';
import { handleValidation } from '../middleware/handle-validation';
import { getUserSchema, searchUserSchema } from '../schemas/user.schema';
import { getUser, searchUser } from '../controllers/user.controller';

const userRouter = Router();

userRouter.use(requireAuth);

userRouter.get('/', handleValidation(searchUserSchema), searchUser);

userRouter.get('/:userId', handleValidation(getUserSchema), getUser);

export default userRouter;

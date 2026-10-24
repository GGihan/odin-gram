import { Router } from 'express';
import { requireAuth } from '../middleware/auth-guards';
import { handleValidation } from '../middleware/handle-validation';
import { searchUserSchema } from '../schemas/user.schema';
import { searchUser } from '../controllers/user.controller';

const userRouter = Router();

userRouter.use(requireAuth);

userRouter.get('/', handleValidation(searchUserSchema), searchUser);

export default userRouter;

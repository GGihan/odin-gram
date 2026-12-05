import { Router } from 'express';
import { handleValidation } from '../middleware/handle-validation';
import { loginUserSchema, registerUserSchema } from '../schemas/auth.schema';
import {
  createGuestLogin,
  getMe,
  loginUser,
  logoutUser,
  registerUser,
} from '../controllers/auth.controller';

const authRouter = Router();

authRouter.post(
  '/register',
  handleValidation(registerUserSchema),
  registerUser,
);

authRouter.post('/login', handleValidation(loginUserSchema), loginUser);

authRouter.post('/logout', logoutUser);

authRouter.get('/me', getMe);

authRouter.post('/guest', createGuestLogin);

export default authRouter;

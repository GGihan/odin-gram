import { Router } from 'express';
import { requireAuth } from '../middleware/auth-guards';
import { uploadImage } from '../middleware/multer-upload';
import { handleValidation } from '../middleware/handle-validation';
import { updateProfileSchema } from '../schemas/profile.schema';
import {
  deleteUserAvatar,
  updateProfile,
  updateUserAvatar,
} from '../controllers/profile.controller';

const profileRouter = Router();

profileRouter.use(requireAuth);

profileRouter.patch('/', handleValidation(updateProfileSchema), updateProfile);

profileRouter.patch('/avatar', uploadImage.single('avatar'), updateUserAvatar);

profileRouter.delete('/avatar', deleteUserAvatar);

export default profileRouter;

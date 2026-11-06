import { Router } from 'express';
import { requireAuth } from '../middleware/auth-guards';
import { uploadAttachments } from '../middleware/multer-upload';
import { createAttachments } from '../controllers/attachment.controller';

const attachmentRouter = Router();

attachmentRouter.use(requireAuth);

attachmentRouter.post(
  '/',
  uploadAttachments.array('files', 4),
  createAttachments,
);

export default attachmentRouter;

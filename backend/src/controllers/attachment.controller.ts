import type { RequestHandler } from 'express';
import { attachmentService } from '../services/attachment.service';

export const createAttachments: RequestHandler = async (req, res) => {
  const userId = req.user!.id;
  const files = req.files as Express.Multer.File[];

  const attachments = await attachmentService.createAttachments(userId, files);

  return res.status(201).json({
    success: true,
    data: attachments,
  });
};

import { BadRequestError } from '../errors/app.error';
import { prisma } from '../lib/prisma';
import type { Attachment } from '../projections/attachment.projections';
import type { ServiceResult } from '../types/service.types';
import { cloudinaryService } from './cloudinary.service';

export const attachmentService = {
  async createAttachments(
    userId: string,
    files: Express.Multer.File[],
  ): Promise<ServiceResult<Attachment[]>> {
    if (!files || files.length === 0) {
      throw new BadRequestError('At least one file must be provided');
    }

    const uploadResults = await Promise.all(
      files.map((file) =>
        cloudinaryService.uploadAttachment(file.buffer, userId),
      ),
    );

    const attachments = await prisma.$transaction(
      uploadResults.map((result, index) =>
        prisma.attachment.create({
          data: {
            url: result.secure_url,
            fileType: result.resource_type === 'image' ? 'IMAGE' : 'FILE',
            size: result.bytes,
            order: index,
            userId,
            postId: null,
          },
        }),
      ),
    );

    return { data: attachments };
  },
};

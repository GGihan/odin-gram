import type { UploadApiOptions, UploadApiResponse } from 'cloudinary';
import { env } from '../config/env';
import { BadGatewayError } from '../errors/app.error';
import { cloudinary, uploadBuffer } from '../lib/cloudinary';
import { logger } from '../lib/pino-logger';

const BASE_FOLDER = env.isTest
  ? 'odin-gram/test'
  : env.isDevelopment
    ? 'odin-gram/dev'
    : 'odin-gram';

// Internal helper wrapping uploadBuffer with centralized error catching & logging
async function executeUpload(
  fileBuffer: Buffer,
  options: UploadApiOptions,
  contextMetadata: Record<string, unknown> = {},
): Promise<UploadApiResponse> {
  try {
    return await uploadBuffer(fileBuffer, options);
  } catch (err) {
    logger.error(
      {
        err,
        ...contextMetadata,
      },
      'Cloudinary upload failed',
    );
    throw new BadGatewayError('Image upload failed');
  }
}

export async function uploadUserAvatar(fileBuffer: Buffer, userId: string) {
  return executeUpload(
    fileBuffer,
    {
      folder: `${BASE_FOLDER}/users`,
      public_id: userId,
      overwrite: true,
      invalidate: true,
      transformation: [
        { width: 300, height: 300, crop: 'fill', gravity: 'center' },
        { fetch_format: 'auto', quality: 'auto' },
      ],
    },
    { userId, context: 'user_avatar_upload' },
  );
}

// export async function uploadChatAvatar(fileBuffer: Buffer, chatId: string) {
//   return executeUpload(
//     fileBuffer,
//     {
//       folder: `${BASE_FOLDER}/chats`,
//       public_id: chatId,
//       overwrite: true,
//       invalidate: true,
//       transformation: [
//         { width: 300, height: 300, crop: 'fill', gravity: 'center' },
//         { fetch_format: 'auto', quality: 'auto' },
//       ],
//     },
//     { chatId, context: 'chat_avatar_upload' },
//   );
// }

export async function uploadPostAttachment(fileBuffer: Buffer, postId: string) {
  return executeUpload(
    fileBuffer,
    {
      folder: `${BASE_FOLDER}/posts/${postId}`,
      overwrite: false,
      transformation: [
        { width: 1200, height: 1200, crop: 'limit' },
        { fetch_format: 'auto', quality: 'auto' },
      ],
    },
    { postId, context: 'post_attachment_upload' },
  );
}

export async function deleteFromCloud(publicId: string) {
  try {
    return await cloudinary.uploader.destroy(publicId);
  } catch (err) {
    logger.error({ err, publicId }, 'Failed to delete asset from Cloudinary');
    throw new BadGatewayError('Failed to remove asset from storage.');
  }
}

export function getPublicIdFromUrl(url: string) {
  if (!url || typeof url !== 'string') return null;
  const match = url.match(/\/upload\/(?:v\d+\/)?(.+?)(?:\.[^/.]+)?$/);
  return match ? match[1] : null;
}

export const cloudinaryService = {
  uploadUserAvatar,
  // uploadChatAvatar,
  uploadPostAttachment,
  deleteFromCloud,
  getPublicIdFromUrl,
};

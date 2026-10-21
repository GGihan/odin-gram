import multer from 'multer';
import { BadRequestError, AppError } from './app.error.js';

export function handleMulterError(err: unknown): AppError | null {
  if (!(err instanceof multer.MulterError)) {
    return null;
  }

  switch (err.code) {
    case 'LIMIT_FILE_SIZE':
      return new BadRequestError(
        'File is too large. Maximum size allowed is 10MB.',
      );
    case 'LIMIT_UNEXPECTED_FILE':
      return new BadRequestError(
        `Unexpected field "${err.field}" in form data.`,
      );
    default:
      return new BadRequestError(`File upload error: ${err.message}`);
  }
}

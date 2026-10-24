import multer from 'multer';
import { BadRequestError } from '../errors/app.error';

// Configure Multer to hold files in temporary RAM first
const storage = multer.memoryStorage();

// Initialize the Multer middleware instance with options for safety
export const uploadImage = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new BadRequestError(`Only image files are allowed!`));
    }
  },
});

export const uploadAttachments = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB
    files: 4, // Max 4 files
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new BadRequestError(`Only image files are allowed!`));
    }
  },
});

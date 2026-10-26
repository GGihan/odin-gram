import z from 'zod';
import { VMSG } from '../constants/error-messages';

export const titleField = z
  .string(VMSG.INVALID_TYPE('title', 'string'))
  .trim()
  .min(3, VMSG.MIN_LENGTH('title', 3))
  .max(50, VMSG.MAX_LENGTH('title', 50));

export const contentField = z
  .string(VMSG.INVALID_TYPE('content', 'string'))
  .trim()
  .min(3, VMSG.MIN_LENGTH('content', 3))
  .max(1000, VMSG.MAX_LENGTH('content', 1000));

export const createPostSchema = {
  body: z.object({
    title: titleField,
    content: contentField,
  }),
};

export type CreatePostInput = z.infer<typeof createPostSchema.body>;

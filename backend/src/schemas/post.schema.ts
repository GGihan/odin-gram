import z from 'zod';
import { VMSG } from '../constants/error-messages';
import { cursorPaginationSchema, uuidSchema } from './common.schema';

const titleField = z
  .string(VMSG.INVALID_TYPE('title', 'string'))
  .trim()
  .min(3, VMSG.MIN_LENGTH('title', 3))
  .max(50, VMSG.MAX_LENGTH('title', 50));

const contentField = z
  .string(VMSG.INVALID_TYPE('content', 'string'))
  .trim()
  .min(3, VMSG.MIN_LENGTH('content', 3))
  .max(1000, VMSG.MAX_LENGTH('content', 1000));

const attachmentIdsField = z
  .array(z.uuid(VMSG.INVALID_UUID()))
  .max(4, VMSG.MAX_VALUE('attachments', 4))
  .optional()
  .default([]);

export const createPostSchema = {
  body: z.object({
    title: titleField,
    content: contentField,
    attachmentIds: attachmentIdsField,
  }),
};

export type CreatePostRawInput = z.input<typeof createPostSchema.body>;
export type CreatePostInput = z.infer<typeof createPostSchema.body>;

export const getFeedSchema = {
  query: cursorPaginationSchema,
};

export type GetFeedQuery = z.infer<typeof getFeedSchema.query>;

export const getPostByIdSchema = {
  params: uuidSchema('postId'),
};

export type GetPostByIdParams = z.infer<typeof getPostByIdSchema.params>;

export const updatePostSchema = {
  params: uuidSchema('postId'),
  body: z
    .object({
      title: titleField.optional(),
      content: contentField.optional(),
    })
    .refine((data) => Object.values(data).some((val) => val !== undefined), {
      message: 'At least one field must be provided for update',
    }),
};

export type UpdatePostParams = z.infer<typeof updatePostSchema.params>;
export type UpdatePostInput = z.infer<typeof updatePostSchema.body>;

export const deletePostSchema = {
  params: uuidSchema('postId'),
};

export type DeletePostParams = z.infer<typeof deletePostSchema.params>;

export const likePostSchema = {
  params: uuidSchema('postId'),
};

export type LikePostParams = z.infer<typeof likePostSchema.params>;

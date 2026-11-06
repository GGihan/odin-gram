import z from 'zod';
import { VMSG } from '../constants/error-messages';
import { cursorPaginationSchema, uuidSchema } from './common.schema';

export const contentField = z
  .string(VMSG.INVALID_TYPE('content', 'string'))
  .trim()
  .min(3, VMSG.MIN_LENGTH('content', 3))
  .max(500, VMSG.MAX_LENGTH('content', 500));

export const createCommentSchema = {
  params: uuidSchema('postId'),
  body: z.object({
    content: contentField,
  }),
};

export type CreateCommentParams = z.infer<typeof createCommentSchema.params>;
export type CreateCommentInput = z.infer<typeof createCommentSchema.body>;

export const getPostCommentsSchema = {
  params: uuidSchema('postId'),
  query: cursorPaginationSchema,
};

export type GetPostCommentsParams = z.infer<
  typeof getPostCommentsSchema.params
>;
export type GetPostCommentsQuery = z.infer<typeof getPostCommentsSchema.query>;

export const updateCommentSchema = {
  params: uuidSchema('commentId'),
  body: z.object({
    content: contentField,
  }),
};

export type UpdateCommentParams = z.infer<typeof updateCommentSchema.params>;
export type UpdateCommentInput = z.infer<typeof updateCommentSchema.body>;

export const deleteCommentSchema = {
  params: uuidSchema('commentId'),
};

export type DeleteCommentParams = z.infer<typeof deleteCommentSchema.params>;

export const likeCommentSchema = {
  params: uuidSchema('commentId'),
};

export type LikeCommentParams = z.infer<typeof likeCommentSchema.params>;

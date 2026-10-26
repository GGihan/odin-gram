import z from 'zod';
import { VMSG } from '../constants/error-messages';
import { uuidSchema } from './common.schema';

export const searchUserSchema = {
  query: z.object({
    search: z
      .string(VMSG.INVALID_TYPE('search', 'string'))
      .trim()
      .max(30, VMSG.MAX_LENGTH('search', 30))
      .optional()
      .default(''),
  }),
};

export type SearchUserQuery = z.infer<typeof searchUserSchema.query>;

export const getUserSchema = {
  params: uuidSchema('userId'),
};

export type GetUserParams = z.infer<typeof getUserSchema.params>;

export const getUserPostsSchema = {
  params: uuidSchema('userId'),
};

export type GetUserPostsParams = z.infer<typeof getUserPostsSchema.params>;

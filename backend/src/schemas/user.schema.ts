import z from 'zod';
import { VMSG } from '../constants/error-messages';
import { cursorPaginationSchema, uuidSchema } from './common.schema';

export const searchUserSchema = {
  query: z
    .object({
      search: z
        .string(VMSG.INVALID_TYPE('search', 'string'))
        .trim()
        .max(30, VMSG.MAX_LENGTH('search', 30))
        .optional()
        .default(''),
    })
    .extend(cursorPaginationSchema.shape),
};

export type SearchUserQuery = z.infer<typeof searchUserSchema.query>;

export const getUserSchema = {
  params: uuidSchema('userId'),
};

export type GetUserParams = z.infer<typeof getUserSchema.params>;

export const getUserPostsSchema = {
  params: uuidSchema('userId'),
  query: cursorPaginationSchema,
};

export type GetUserPostsParams = z.infer<typeof getUserPostsSchema.params>;
export type GetUserPostsQuery = z.infer<typeof getUserPostsSchema.query>;

export const getFollowersSchema = {
  params: uuidSchema('userId'),
  query: cursorPaginationSchema,
};

export type GetFollowersParams = z.infer<typeof getFollowersSchema.params>;
export type GetFollowersQuery = z.infer<typeof getFollowersSchema.query>;

export const getFollowingSchema = {
  params: uuidSchema('userId'),
  query: cursorPaginationSchema,
};

export type GetFollowingParams = z.infer<typeof getFollowingSchema.params>;
export type GetFollowingQuery = z.infer<typeof getFollowingSchema.query>;

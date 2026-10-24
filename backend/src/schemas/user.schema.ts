import z from 'zod';
import { VMSG } from '../constants/error-messages';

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

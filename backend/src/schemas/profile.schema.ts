import z from 'zod';
import { VMSG } from '../constants/error-messages';

export const displayNameField = z
  .string(VMSG.INVALID_TYPE('display name', 'string'))
  .trim()
  .min(3, VMSG.MIN_LENGTH('display name', 3))
  .max(30, VMSG.MAX_LENGTH('display name', 30))
  .regex(/^[a-zA-Z0-9_ -]+$/, {
    message:
      'display name can only contain letters, numbers, underscores, and dashes',
  });

export const bioField = z
  .string(VMSG.INVALID_TYPE('bio', 'string'))
  .trim()
  .max(100, VMSG.MAX_LENGTH('display name', 100));

export const updateProfileSchema = {
  body: z
    .object({
      displayName: displayNameField.optional(),
      bio: bioField.optional(),
    })
    .refine((data) => Object.values(data).some((val) => val !== undefined), {
      message: 'At least one field must be provided for update',
    }),
};

export type UpdateProfileInput = z.infer<typeof updateProfileSchema.body>;

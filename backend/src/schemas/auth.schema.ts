import z from 'zod';
import { VMSG } from '../constants/error-messages';

export const registerUserSchema = {
  body: z
    .object({
      username: z
        .string(VMSG.INVALID_TYPE('username', 'string'))
        .trim()
        .toLowerCase()
        .min(3, VMSG.MIN_LENGTH('username', 3))
        .max(30, VMSG.MAX_LENGTH('username', 30))
        .regex(/^[a-zA-Z0-9_-]+$/, {
          message:
            'username can only contain letters, numbers, underscores, and dashes',
        }),
      password: z
        .string(VMSG.INVALID_TYPE('password', 'string'))
        .min(8, VMSG.MIN_LENGTH('password', 8))
        .max(72, VMSG.MAX_LENGTH('password', 72)),
      passwordConfirm: z.string(
        VMSG.INVALID_TYPE('confirm password', 'string'),
      ),
    })
    .refine((data) => data.password === data.passwordConfirm, {
      message: 'passwords do not match',
      path: ['passwordConfirm'], // Binds the error directly to the 'passwordConfirm' field
    }),
};

export const loginUserSchema = {
  body: z.object({
    username: z
      .string(VMSG.INVALID_TYPE('username', 'string'))
      .trim()
      .toLowerCase()
      .min(3, VMSG.MIN_LENGTH('username', 3))
      .max(30, VMSG.MAX_LENGTH('username', 30))
      .regex(/^[a-zA-Z0-9_-]+$/, {
        message:
          'username can only contain letters, numbers, underscores, and dashes',
      }),
    password: z
      .string(VMSG.INVALID_TYPE('password', 'string'))
      .min(8, VMSG.MIN_LENGTH('password', 8))
      .max(72, VMSG.MAX_LENGTH('password', 72)),
  }),
};

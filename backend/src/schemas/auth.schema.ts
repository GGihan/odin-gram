import z from 'zod';
import { VMSG } from '../constants/error-messages';

export const usernameField = z
  .string(VMSG.INVALID_TYPE('username', 'string'))
  .trim()
  .toLowerCase()
  .min(3, VMSG.MIN_LENGTH('username', 3))
  .max(30, VMSG.MAX_LENGTH('username', 30))
  .regex(/^[a-zA-Z0-9_ -]+$/, {
    message:
      'username can only contain letters, numbers, underscores, and dashes',
  });

export const passwordField = z
  .string(VMSG.INVALID_TYPE('password', 'string'))
  .min(8, VMSG.MIN_LENGTH('password', 8))
  .max(72, VMSG.MAX_LENGTH('password', 72));

export const registerUserSchema = {
  body: z
    .object({
      username: usernameField,
      password: passwordField,
      passwordConfirm: z.string(
        VMSG.INVALID_TYPE('confirm password', 'string'),
      ),
    })
    .refine((data) => data.password === data.passwordConfirm, {
      message: 'passwords do not match', // Binds the error directly to the 'passwordConfirm' field
      path: ['passwordConfirm'],
    }),
};

export const loginUserSchema = {
  body: z.object({
    username: z
      .string(VMSG.INVALID_TYPE('username', 'string'))
      .trim()
      .toLowerCase()
      .min(1, VMSG.REQUIRED('username')),
    password: z
      .string(VMSG.INVALID_TYPE('password', 'string'))
      .min(1, VMSG.REQUIRED('password')),
  }),
};

export type RegisterUserInput = z.infer<typeof registerUserSchema.body>;

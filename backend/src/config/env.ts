import 'dotenv/config';
import { z } from 'zod';

const envSchema = z
  .object({
    NODE_ENV: z
      .enum(['development', 'test', 'production'])
      .default('development'),
    PORT: z.coerce.number().default(8080),
    DATABASE_URL: z.string().min(1, 'DATABASE_URL is required'),
    DIRECT_URL: z.string().min(1).optional(),
    SESSION_SECRET: z.string().min(1, 'SESSION_SECRET is required'),
    FRONTEND_URL: z.url().optional(),

    CLOUDINARY_CLOUD_NAME: z
      .string()
      .min(1, 'CLOUDINARY_CLOUD_NAME is required'),
    CLOUDINARY_API_KEY: z.string().min(1, 'CLOUDINARY_API_KEY is required'),
    CLOUDINARY_API_SECRET: z
      .string()
      .min(1, 'CLOUDINARY_CLOUD_NAME is required'),
    CLOUDINARY_URL: z.string().min(1, 'CLOUDINARY_URL is required'),
  })
  .transform((data) => ({
    ...data,
    isProduction: data.NODE_ENV === 'production',
    isDevelopment: data.NODE_ENV === 'development',
    isTest: data.NODE_ENV === 'test',
  }));

export const env = envSchema.parse(process.env);
export type Env = z.infer<typeof envSchema>;

import { AppError } from "./app.error";
import { handleMulterError } from "./multer.error";
import { handlePrismaError } from "./prisma.error";
export type ErrorTransformer = (err: unknown) => AppError | null;

const errorTransformers: ErrorTransformer[] = [
  handlePrismaError,
  handleMulterError,
  // add new transformers here
];

export function normalizeError(err: unknown): AppError {
  // If custom AppErrors
  if (err instanceof AppError) {
    return err;
  }

  // Run through transformers until one converts it
  for (const transform of errorTransformers) {
    const transformed = transform(err);
  
    if (transformed) {
      return transformed;
    }
  }

  // Handle standard JavaScript runtime errors (e.g. ReferenceError, TypeError)
  if (err instanceof Error) {
    const internalError = new AppError(err.message, 500);
    internalError.stack = err.stack;
    return internalError;
  }

  return new AppError(
    typeof err === 'string' ? err : 'An unexpected internal error occurred.',
    500
  );
};
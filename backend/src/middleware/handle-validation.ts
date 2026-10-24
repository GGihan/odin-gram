import type { Request, Response, NextFunction } from 'express';
import { type ZodType } from 'zod';

interface RequestSchemas {
  body?: ZodType;
  query?: ZodType;
  params?: ZodType;
}

// Returns: { "field": "username", "message": "Too short" },
//          { "field": "email", "message": "Invalid address" }
export const handleValidation = (schemas: RequestSchemas) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    const targets: (keyof RequestSchemas)[] = ['params', 'query', 'body'];

    for (const target of targets) {
      const schema = schemas[target];
      if (!schema) continue;

      const result = await schema.safeParseAsync(req[target]);

      if (!result.success) {
        return res.status(400).json({
          success: false,
          message: `Validation failed on ${target}.`,
          errors: result.error.issues.map((issue) => ({
            field: issue.path.length > 0 ? issue.path.join('.') : 'general',
            message: issue.message,
          })),
        });
      }

      Object.defineProperty(req, target, {
        value: result.data,
        writable: true,
        enumerable: true,
        configurable: true,
      });
    }

    next();
  };
};

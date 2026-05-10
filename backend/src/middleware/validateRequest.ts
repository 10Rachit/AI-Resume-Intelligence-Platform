import { AnyZodObject } from 'zod';
import { NextFunction, Request, Response } from 'express';
import { ApiError } from '../utils/ApiError';

export function validateBody(schema: AnyZodObject) {
  return (req: Request, _res: Response, next: NextFunction) => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      return next(
        new ApiError(400, 'Invalid request body', result.error.flatten())
      );
    }
    req.body = result.data;
    return next();
  };
}


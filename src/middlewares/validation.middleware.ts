import type { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { ForbiddenError, ValidationError, type IUserReq } from '@types';

export function validate(schema: z.ZodSchema) {
  return (req: Request, _res: Response, next: NextFunction) => {
    try {
      const validated = schema.parse(req.body);
      req.body = validated;
      next();
    } catch (error) {
      if (error instanceof z.ZodError) {
        const validationErrors = error.issues.map(issue => ({
          field: issue.path.join('.'),
          message: issue.message,
        }));

        next(
          new ValidationError('Validation failed', { errors: validationErrors })
        );
      } else {
        next(error);
      }
    }
  };
}

export function requireRole(role: IUserReq['role']) {
  return (req: Request, _res: Response, next: NextFunction) => {
    if (req.isAuthenticated() && req.user.role === role) {
      return next();
    }
    next(new ForbiddenError('Forbidden'));
  };
}

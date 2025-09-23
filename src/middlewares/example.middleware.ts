/**
 * MIDDLEWARE FOLDER
 *
 * This folder contains custom Express middleware functions that handle cross-cutting concerns
 * like authentication, validation, logging, rate limiting, and request processing.
 *
 * EXISTING MIDDLEWARE (KEEP THESE):
 * - auth.ts: JWT authentication middleware - ready to use
 * - validation.ts: Request validation using Zod schemas - ready to use
 *
 * WHAT TO DO:
 * 1. Use the existing auth.ts and validation.ts middleware
 * 2. Create additional middleware as needed for your application
 * 3. Follow the Express middleware pattern: (req, res, next) => void
 * 4. Use the existing error classes and response handlers
 *
 * EXAMPLE ADDITIONAL MIDDLEWARE:
 */

import type { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { ForbiddenError, ValidationError, BadRequestError } from '@types';
import { logger } from '@utils/logger.ts';
import type { IUserReq } from '@types';

// TODO: Create rate limiting middleware
export function rateLimit(options: {
  windowMs: number;
  max: number;
  message?: string;
}) {
  // Implementation would use a store (Redis, memory, etc.) to track requests
  return (req: Request, res: Response, next: NextFunction) => {
    // TODO: Implement rate limiting logic
    // Check request count for IP/user within time window
    // If exceeded, return 429 Too Many Requests
    // Otherwise, increment counter and continue

    next(); // Placeholder - replace with actual rate limiting
  };
}

// TODO: Create role-based access control middleware
export function requirePermission(permission: string) {
  return (req: Request, _res: Response, next: NextFunction) => {
    const user = req.user as IUserReq;

    if (!user) {
      return next(new ForbiddenError('Authentication required'));
    }

    // TODO: Implement permission checking logic
    // This could check user roles, permissions, or custom access rules
    // Example: if (!user.permissions?.includes(permission)) { ... }

    next(); // Placeholder - replace with actual permission check
  };
}

// TODO: Create file upload middleware
export function fileUpload(options: {
  maxSize?: number;
  allowedTypes?: string[];
  destination?: string;
}) {
  return (req: Request, _res: Response, next: NextFunction) => {
    // TODO: Use multer or similar library for file uploads
    // Validate file size, type, and handle storage
    // Add file information to req.file or req.files

    next();
  };
}

// TODO: Create request logging middleware
export function requestLogger(
  req: Request,
  _res: Response,
  next: NextFunction
) {
  const start = Date.now();

  // Log request details
  logger.info('Incoming request', {
    method: req.method,
    url: req.url,
    ip: req.ip,
    userAgent: req.get('User-Agent'),
    userId: req.user?.id,
  });

  // Override res.end to log response time
  const originalEnd = _res.end;
  _res.end = function (chunk?: any, encoding?: any) {
    const duration = Date.now() - start;
    logger.info('Request completed', {
      method: req.method,
      url: req.url,
      statusCode: _res.statusCode,
      duration: `${duration}ms`,
    });

    originalEnd.call(this, chunk, encoding);
  };

  next();
}

// TODO: Create input sanitization middleware
export function sanitizeInput(
  req: Request,
  _res: Response,
  next: NextFunction
) {
  // TODO: Sanitize request body, query params, and params
  // Remove or escape potentially dangerous characters
  // Trim whitespace, normalize data formats

  if (req.body && typeof req.body === 'object') {
    // Example: sanitize string fields
    Object.keys(req.body).forEach(key => {
      if (typeof req.body[key] === 'string') {
        req.body[key] = req.body[key].trim();
        // TODO: Add more sanitization as needed (escape HTML, etc.)
      }
    });
  }

  next();
}

// TODO: Create API versioning middleware
export function apiVersion(version: string) {
  return (req: Request, _res: Response, next: NextFunction) => {
    const requestedVersion = req.headers['api-version'] || req.query.version;

    if (requestedVersion && requestedVersion !== version) {
      return next(new BadRequestError(`API version ${version} required`));
    }

    // Add version info to request for use in controllers
    (req as any).apiVersion = version;

    next();
  };
}

// TODO: Create cache middleware
export function cache(options: { ttl: number; key?: string }) {
  return (req: Request, res: Response, next: NextFunction) => {
    // TODO: Implement caching logic
    // Check if cached response exists for the request
    // If yes, return cached response
    // If no, continue to controller and cache the response

    const cacheKey = options.key || `${req.method}:${req.originalUrl}`;

    // TODO: Check cache store (Redis, memory, etc.)
    // If found: return cached response
    // If not found: continue and cache response after controller

    next();
  };
}

// TODO: Create request validation middleware for query parameters
export function validateQuery(schema: z.ZodSchema) {
  return (req: Request, _res: Response, next: NextFunction) => {
    try {
      const validated = schema.parse(req.query);
      req.query = validated;
      next();
    } catch (error) {
      if (error instanceof z.ZodError) {
        const validationErrors = error.issues.map(issue => ({
          field: issue.path.join('.'),
          message: issue.message,
        }));

        next(
          new ValidationError('Query validation failed', {
            errors: validationErrors,
          })
        );
      } else {
        next(error);
      }
    }
  };
}

// TODO: Create CORS middleware for specific routes
export function corsForRoute(origins: string[]) {
  return (req: Request, res: Response, next: NextFunction) => {
    const origin = req.headers.origin;

    if (origin && origins.includes(origin)) {
      res.header('Access-Control-Allow-Origin', origin);
    }

    res.header('Access-Control-Allow-Credentials', 'true');
    res.header('Access-Control-Allow-Methods', 'GET,PUT,POST,DELETE,OPTIONS');
    res.header(
      'Access-Control-Allow-Headers',
      'Origin,X-Requested-With,Content-Type,Accept,Authorization'
    );

    if (req.method === 'OPTIONS') {
      res.sendStatus(200);
    } else {
      next();
    }
  };
}

/**
 * NOTES FOR DEVELOPMENT:
 *
 * 1. Keep middleware focused on a single responsibility
 * 2. Use existing error classes for consistent error handling
 * 3. Add proper TypeScript types for request extensions
 * 4. Use the logger utility for consistent logging
 * 5. Consider performance impact, especially for high-traffic middleware
 * 6. Make middleware configurable through options parameters
 * 7. Add proper error handling within middleware functions
 * 8. Use next() to pass control to the next middleware
 * 9. Use next(error) to trigger error handling middleware
 * 10. Document middleware purpose and usage with JSDoc comments
 *
 * COMMON MIDDLEWARE PATTERNS:
 * - Authentication: Verify user identity
 * - Authorization: Check user permissions
 * - Validation: Validate request data
 * - Logging: Track requests and responses
 * - Rate Limiting: Prevent abuse
 * - Caching: Improve performance
 * - Error Handling: Centralized error processing
 * - Security: CORS, CSP, input sanitization
 * - Monitoring: Health checks, metrics collection
 */

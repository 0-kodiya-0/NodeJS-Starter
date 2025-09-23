import passport from 'passport';
import type { Request, Response, NextFunction } from 'express';
import { ServerError, AuthError } from '@types';
import type { IUserDocument, IUserReq } from '@types';

export interface AuthRequest extends Request {
  user?: IUserReq;
}

export function authenticateJWT(
  req: AuthRequest,
  res: Response,
  next: NextFunction
) {
  passport.authenticate(
    'jwt',
    { session: false },
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (err: any, user: IUserDocument, info: any) => {
      if (err) {
        return next(new ServerError('Authentication failed'));
      }

      if (!user) {
        return next(new AuthError(info?.message || 'Invalid or missing token'));
      }

      req.user = {
        id: user._id.toString(),
        email: user.email,
        name: user.name,
        isVerified: user.isVerified,
        role: user.role,
      };

      next();
    }
  )(req, res, next);
}

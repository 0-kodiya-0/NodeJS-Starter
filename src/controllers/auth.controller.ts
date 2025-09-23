import type { Request, Response, NextFunction } from 'express';
import { UserService } from '@src/services/user.service';
import { JsonSuccess, AuthError } from '@types';
import { logger } from '@utils/logger.ts';
import type { AuthRequest } from '@src/middlewares/auth.middleware';
import { asyncHandler } from '@src/utils/response.handlers';

const setTokenCookie = (res: Response, token: string): void => {
  const cookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict' as const,
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days in milliseconds
  };

  res.cookie('authToken', token, cookieOptions);
};

export class AuthController {
  /**
   * Register a new user
   * POST /api/auth/register
   */
  static register = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      const { name, email, password } = req.body;

      const result = await UserService.createUser({ name, email, password });

      setTokenCookie(res, result.token);

      next(
        new JsonSuccess(
          {
            message: 'User registered successfully',
            user: result.user,
            token: result.token,
          },
          201
        )
      );
    }
  );

  /**
   * Login user
   * POST /api/auth/login
   */
  static login = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      const { email, password } = req.body;

      const result = await UserService.authenticateUser(email, password);

      setTokenCookie(res, result.token);

      next(
        new JsonSuccess({
          message: 'Login successful',
          user: result.user,
          token: result.token,
        })
      );
    }
  );

  /**
   * Get current user profile
   * GET /api/auth/me
   */
  static getMe = asyncHandler(
    async (req: AuthRequest, _res: Response, next: NextFunction) => {
      if (!req.user) {
        throw new AuthError('User not authenticated');
      }

      const user = await UserService.getUserById(req.user.id);

      logger.info(`Profile accessed by user: ${user.email}`);

      next(
        new JsonSuccess({
          message: 'User profile retrieved successfully',
          user,
        })
      );
    }
  );

  /**
   * Update user profile
   * PUT /api/auth/update
   */
  static updatePassword = asyncHandler(
    async (req: AuthRequest, res: Response, next: NextFunction) => {
      if (!req.user) {
        throw new AuthError('User not authenticated');
      }

      const { oldPassword, newPassword } = req.body;

      const updated = await UserService.updatePassword(req.user.id, {
        oldPassword,
        newPassword,
      });

      if (updated.updated) {
        res.clearCookie('authToken', {
          httpOnly: true,
          secure: process.env.NODE_ENV === 'production',
          sameSite: 'strict',
        });

        logger.info(`User logged out: ${req.user?.email || 'Unknown'}`);

        next(
          new JsonSuccess({
            message: "Password didn't update successfully. Logged out ...",
            updated,
          })
        );
      } else {
        next(
          new JsonSuccess({
            message: "Password didn't update successfully",
            updated,
          })
        );
      }
    }
  );

  /**
   * Update user profile
   * PUT /api/auth/update
   */
  static updateProfile = asyncHandler(
    async (req: AuthRequest, _res: Response, next: NextFunction) => {
      if (!req.user) {
        throw new AuthError('User not authenticated');
      }

      const { name, email } = req.body;

      const user = await UserService.updateUser(req.user.id, {
        name,
        email,
      });

      next(
        new JsonSuccess({
          message: 'Profile updated successfully',
          user,
        })
      );
    }
  );

  /**
   * Logout user
   * POST /api/auth/logout
   */
  static logout = asyncHandler(
    async (req: AuthRequest, res: Response, next: NextFunction) => {
      res.clearCookie('authToken', {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
      });

      logger.info(`User logged out: ${req.user?.email || 'Unknown'}`);

      next(
        new JsonSuccess({
          message: 'Logged out successfully',
        })
      );
    }
  );

  /**
   * Admin: Get all users
   * GET /api/auth/users (Admin only)
   */
  static getAllUsers = asyncHandler(
    async (req: AuthRequest, _res: Response, next: NextFunction) => {
      if (!req.user) {
        throw new AuthError('User not authenticated');
      }

      if (req.user.role !== 'admin') {
        throw new AuthError('Access denied. Admin privileges required.');
      }

      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 10;

      const result = await UserService.getAllUsers({ page, limit });

      logger.info(`Admin ${req.user.email} accessed user list`);

      next(
        new JsonSuccess({
          message: 'Users retrieved successfully',
          users: result.users,
          pagination: result.pagination,
        })
      );
    }
  );

  /**
   * Admin: Verify user
   * PUT /api/auth/users/:id/verify (Admin only)
   */
  static verifyUser = asyncHandler(
    async (req: AuthRequest, _res: Response, next: NextFunction) => {
      if (!req.user) {
        throw new AuthError('User not authenticated');
      }

      if (req.user.role !== 'admin') {
        throw new AuthError('Access denied. Admin privileges required.');
      }

      const userId = req.params.id;
      const { isVerified } = req.body;

      const user = await UserService.verifyUser(userId, isVerified);

      logger.info(
        `Admin ${req.user.email} ${isVerified ? 'verified' : 'unverified'} user: ${user.email}`
      );

      next(
        new JsonSuccess({
          message: `User ${isVerified ? 'verified' : 'unverified'} successfully`,
          user,
        })
      );
    }
  );

  /**
   * Admin: Delete user
   * DELETE /api/auth/users/:id (Admin only)
   */
  static deleteUser = asyncHandler(
    async (req: AuthRequest, _res: Response, next: NextFunction) => {
      if (!req.user) {
        throw new AuthError('User not authenticated');
      }

      if (req.user.role !== 'admin') {
        throw new AuthError('Access denied. Admin privileges required.');
      }

      const userId = req.params.id;

      const deletedUser = await UserService.deleteUser(userId, req.user.id);

      logger.info(`Admin ${req.user.email} deleted user: ${deletedUser.email}`);

      next(
        new JsonSuccess({
          message: 'User deleted successfully',
          deletedUser,
        })
      );
    }
  );

  /**
   * Admin: Get user statistics
   * GET /api/auth/stats (Admin only)
   */
  static getUserStats = asyncHandler(
    async (req: AuthRequest, _res: Response, next: NextFunction) => {
      if (!req.user) {
        throw new AuthError('User not authenticated');
      }

      if (req.user.role !== 'admin') {
        throw new AuthError('Access denied. Admin privileges required.');
      }

      const stats = await UserService.getUserStats();

      logger.info(`Admin ${req.user.email} accessed user statistics`);

      next(
        new JsonSuccess({
          message: 'User statistics retrieved successfully',
          stats,
        })
      );
    }
  );
}

export const {
  register,
  login,
  getMe,
  updateProfile,
  logout,
  getAllUsers,
  verifyUser,
  deleteUser,
  getUserStats,
} = AuthController;

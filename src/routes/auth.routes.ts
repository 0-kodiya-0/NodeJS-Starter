import { Router } from 'express';
import { AuthController } from '@src/controllers/auth.controller.ts';
import {
  requireRole,
  validate,
} from 'src/middlewares/validation.middleware.ts';
import { authenticateJWT } from 'src/middlewares/auth.middleware.ts';
import {
  registerSchema,
  loginSchema,
  updateProfileSchema,
  verifyUserSchema,
  updatePasswordSchema,
} from '../utils/validation.ts';

const router = Router();

// ============================================
// Public Routes (No Authentication Required)
// ============================================

/**
 * @route   POST /api/auth/register
 * @desc    Register a new user
 * @access  Public
 * @body    { name: string, email: string, password: string }
 */
router.post('/register', validate(registerSchema), AuthController.register);

/**
 * @route   POST /api/auth/login
 * @desc    Authenticate user and return JWT token
 * @access  Public
 * @body    { email: string, password: string }
 */
router.post('/login', validate(loginSchema), AuthController.login);

// ============================================
// Protected Routes (Authentication Required)
// ============================================

/**
 * @route   GET /api/auth/me
 * @desc    Get current user profile
 * @access  Private
 * @headers Authorization: Bearer <token> OR Cookie: authToken
 */
router.get('/me', authenticateJWT, AuthController.getMe);

/**
 * @route   PUT /api/auth/update/password
 * @desc    Update user password (password)
 * @access  Private
 * @body    { oldPassword: string, newPassword: string }
 */
router.put(
  '/update/password',
  authenticateJWT,
  validate(updatePasswordSchema),
  AuthController.updatePassword
);

/**
 * @route   PUT /api/auth/update
 * @desc    Update user profile (name, email, password)
 * @access  Private
 * @body    { name?: string, email?: string, password?: string }
 */
router.put(
  '/update',
  authenticateJWT,
  validate(updateProfileSchema),
  AuthController.updateProfile
);

/**
 * @route   POST /api/auth/logout
 * @desc    Logout user (clear authentication cookie)
 * @access  Private
 */
router.post('/logout', authenticateJWT, AuthController.logout);

// ============================================
// Admin Routes (Authentication + Admin Role Required)
// ============================================

/**
 * @route   GET /api/auth/users
 * @desc    Get all users with pagination (Admin only)
 * @access  Private/Admin
 * @query   ?page=1&limit=10
 */
router.get(
  '/users',
  authenticateJWT,
  requireRole('admin'),
  AuthController.getAllUsers
);

/**
 * @route   GET /api/auth/stats
 * @desc    Get user statistics (Admin only)
 * @access  Private/Admin
 */
router.get(
  '/stats',
  authenticateJWT,
  requireRole('admin'),
  AuthController.getUserStats
);

/**
 * @route   PUT /api/auth/users/:id/verify
 * @desc    Verify or unverify user account (Admin only)
 * @access  Private/Admin
 * @params  id - User ID (MongoDB ObjectId)
 * @body    { isVerified: boolean }
 */
router.put(
  '/users/:id/verify',
  authenticateJWT,
  requireRole('admin'),
  validate(verifyUserSchema),
  AuthController.verifyUser
);

/**
 * @route   DELETE /api/auth/users/:id
 * @desc    Delete user account (Admin only)
 * @access  Private/Admin
 * @params  id - User ID (MongoDB ObjectId)
 */
router.delete(
  '/users/:id',
  authenticateJWT,
  requireRole('admin'),
  AuthController.deleteUser
);

export default router;

import { z } from 'zod';

export const registerSchema = z.object({
  name: z
    .string('Name must be a string')
    .min(1, 'Name is required')
    .max(50, 'Name cannot exceed 50 characters')
    .trim(),
  email: z.string().email('Invalid email format').toLowerCase(),
  password: z
    .string()
    .min(6, 'Password must be at least 6 characters')
    .max(128, 'Password cannot exceed 128 characters'),
});

export const loginSchema = z.object({
  email: z.string().email('Invalid email format').toLowerCase(),
  password: z.string().min(1, 'Password is required'),
});

export const updatePasswordSchema = z.object({
  oldPassword: z
    .string()
    .min(6, 'Old Password must be at least 6 characters')
    .max(128, 'Old Password cannot exceed 128 characters'),
  newPassword: z
    .string()
    .min(6, 'New Password must be at least 6 characters')
    .max(128, 'New Password cannot exceed 128 characters'),
});

export const updateProfileSchema = z
  .object({
    name: z
      .string()
      .min(1, 'Name is required')
      .max(50, 'Name cannot exceed 50 characters')
      .trim()
      .optional(),
    email: z.string().email('Invalid email format').toLowerCase().optional(),
  })
  .refine(data => data.name || data.email, {
    message: 'At least one field (name or email) must be provided',
  });

export const verifyUserSchema = z.object({
  isVerified: z.boolean('isVerified must be a boolean'),
});

export const idParamSchema = z.object({
  id: z
    .string()
    .regex(
      /^[0-9a-fA-F]{24}$/,
      'Invalid ID format - must be a valid MongoDB ObjectId'
    ),
});

export const paginationSchema = z.object({
  page: z
    .string()
    .regex(/^\d+$/, 'Page must be a positive number')
    .transform(val => parseInt(val))
    .refine(val => val >= 1, 'Page must be at least 1')
    .optional()
    .default(1),
  limit: z
    .string()
    .regex(/^\d+$/, 'Limit must be a positive number')
    .transform(val => parseInt(val))
    .refine(val => val >= 1 && val <= 100, 'Limit must be between 1 and 100')
    .optional()
    .default(10),
});

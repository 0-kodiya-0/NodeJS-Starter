/**
 * VALIDATION SCHEMAS
 *
 * This file contains Zod validation schemas for your API endpoints.
 * These schemas validate request data (body, params, query) before it reaches controllers.
 *
 * WHAT TO DO:
 * 1. Create validation schemas for each entity and operation
 * 2. Use the existing patterns and extend them for your use cases
 * 3. Include comprehensive validation with clear error messages
 * 4. Export schemas to use with the validation middleware
 * 5. Keep schemas focused and reusable
 *
 * EXISTING SCHEMAS (KEEP THESE):
 * - registerSchema, loginSchema, updatePasswordSchema, updateProfileSchema
 * - verifyUserSchema, idParamSchema, paginationSchema
 *
 * EXAMPLE ADDITIONAL SCHEMAS:
 */

import { z } from 'zod';

// ============================================
// Reusable Base Schemas
// ============================================

// TODO: Create reusable field validators
const nameSchema = z
  .string('Name must be a string')
  .min(1, 'Name is required')
  .max(100, 'Name cannot exceed 100 characters')
  .trim();

const emailSchema = z
  .string('Email must be a string')
  .email('Invalid email format')
  .toLowerCase();

const priceSchema = z
  .number('Price must be a number')
  .min(0, 'Price cannot be negative')
  .max(1000000, 'Price cannot exceed 1,000,000');

const statusSchema = z.enum(['active', 'inactive', 'pending'], {
  errorMap: () => ({ message: 'Status must be active, inactive, or pending' }),
});

// ============================================
// Example Entity Schemas
// ============================================

export const createExampleSchema = z.object({
  name: nameSchema,
  email: emailSchema,
  price: priceSchema,
  status: statusSchema.optional().default('pending'),
  isPublished: z
    .boolean('isPublished must be a boolean')
    .optional()
    .default(false),
  tags: z
    .array(
      z
        .string()
        .min(1, 'Tag cannot be empty')
        .max(50, 'Tag cannot exceed 50 characters')
    )
    .max(10, 'Cannot have more than 10 tags')
    .optional()
    .default([]),
  description: z
    .string('Description must be a string')
    .max(1000, 'Description cannot exceed 1000 characters')
    .optional(),
});

export const updateExampleSchema = z
  .object({
    name: nameSchema.optional(),
    email: emailSchema.optional(),
    price: priceSchema.optional(),
    status: statusSchema.optional(),
    isPublished: z.boolean('isPublished must be a boolean').optional(),
    tags: z
      .array(
        z
          .string()
          .min(1, 'Tag cannot be empty')
          .max(50, 'Tag cannot exceed 50 characters')
      )
      .max(10, 'Cannot have more than 10 tags')
      .optional(),
    description: z
      .string('Description must be a string')
      .max(1000, 'Description cannot exceed 1000 characters')
      .optional(),
  })
  .refine(data => Object.values(data).some(value => value !== undefined), {
    message: 'At least one field must be provided for update',
  });

// ============================================
// Parameter Validation Schemas
// ============================================

export const exampleIdSchema = z.object({
  id: z
    .string('ID must be a string')
    .regex(
      /^[0-9a-fA-F]{24}$/,
      'Invalid ID format - must be a valid MongoDB ObjectId'
    ),
});

// TODO: Create schemas for other parameter patterns
export const slugSchema = z.object({
  slug: z
    .string('Slug must be a string')
    .regex(
      /^[a-z0-9-]+$/,
      'Slug must contain only lowercase letters, numbers, and hyphens'
    )
    .min(3, 'Slug must be at least 3 characters')
    .max(50, 'Slug cannot exceed 50 characters'),
});

// ============================================
// Query Parameter Schemas
// ============================================

export const exampleFilterSchema = z.object({
  status: statusSchema.optional(),
  isPublished: z
    .string()
    .transform(val => val === 'true')
    .pipe(z.boolean())
    .optional(),
  priceMin: z
    .string()
    .regex(/^\d+(\.\d{1,2})?$/, 'Price must be a valid number')
    .transform(val => parseFloat(val))
    .pipe(z.number().min(0, 'Minimum price cannot be negative'))
    .optional(),
  priceMax: z
    .string()
    .regex(/^\d+(\.\d{1,2})?$/, 'Price must be a valid number')
    .transform(val => parseFloat(val))
    .pipe(z.number().min(0, 'Maximum price cannot be negative'))
    .optional(),
  tags: z
    .string()
    .transform(val =>
      val
        .split(',')
        .map(tag => tag.trim())
        .filter(tag => tag.length > 0)
    )
    .pipe(z.array(z.string().min(1)))
    .optional(),
  search: z
    .string('Search must be a string')
    .min(1, 'Search term must be at least 1 character')
    .max(100, 'Search term cannot exceed 100 characters')
    .optional(),
  dateFrom: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be in YYYY-MM-DD format')
    .transform(val => new Date(val))
    .optional(),
  dateTo: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be in YYYY-MM-DD format')
    .transform(val => new Date(val))
    .optional(),
});

export const exampleSearchSchema = z.object({
  q: z
    .string('Search query must be a string')
    .min(1, 'Search query must be at least 1 character')
    .max(100, 'Search query cannot exceed 100 characters'),
  // Include filter options
  ...exampleFilterSchema.shape,
});

// ============================================
// Sorting and Pagination Schemas
// ============================================

export const exampleSortSchema = z.object({
  sortBy: z
    .enum(['name', 'price', 'createdAt', 'updatedAt', 'status'], {
      errorMap: () => ({ message: 'Invalid sort field' }),
    })
    .optional()
    .default('createdAt'),
  sortOrder: z
    .enum(['asc', 'desc'], {
      errorMap: () => ({ message: 'Sort order must be asc or desc' }),
    })
    .optional()
    .default('desc'),
});

// Combine pagination with filtering and sorting
export const exampleListSchema = paginationSchema
  .merge(exampleFilterSchema)
  .merge(exampleSortSchema);

// ============================================
// Bulk Operation Schemas
// ============================================

export const bulkUpdateSchema = z.object({
  ids: z
    .array(z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid ID format'))
    .min(1, 'At least one ID is required')
    .max(100, 'Cannot update more than 100 items at once'),
  updateData: updateExampleSchema.omit({
    /* exclude fields that shouldn't be bulk updated */
  }),
});

export const bulkDeleteSchema = z.object({
  ids: z
    .array(z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid ID format'))
    .min(1, 'At least one ID is required')
    .max(50, 'Cannot delete more than 50 items at once'),
  confirm: z
    .boolean('Confirmation must be a boolean')
    .refine(val => val === true, {
      message: 'Bulk deletion must be confirmed',
    }),
});

// ============================================
// File Upload Schemas
// ============================================

export const fileUploadSchema = z.object({
  filename: z
    .string('Filename must be a string')
    .min(1, 'Filename is required')
    .max(255, 'Filename cannot exceed 255 characters')
    .regex(/^[^<>:"/\\|?*]+$/, 'Filename contains invalid characters'),
  fileType: z.enum(['image', 'document', 'video'], {
    errorMap: () => ({
      message: 'File type must be image, document, or video',
    }),
  }),
  fileSize: z
    .number('File size must be a number')
    .min(1, 'File cannot be empty')
    .max(10 * 1024 * 1024, 'File cannot exceed 10MB'), // 10MB limit
});

// ============================================
// Export/Import Schemas
// ============================================

export const exportSchema = z.object({
  format: z.enum(['csv', 'json', 'xlsx'], {
    errorMap: () => ({ message: 'Export format must be csv, json, or xlsx' }),
  }),
  includeDeleted: z
    .string()
    .transform(val => val === 'true')
    .pipe(z.boolean())
    .optional()
    .default(false),
  // Include filter options for export
  ...exampleFilterSchema.shape,
});

// ============================================
// Settings/Configuration Schemas
// ============================================

export const settingsSchema = z.object({
  itemsPerPage: z
    .number('Items per page must be a number')
    .min(5, 'Minimum items per page is 5')
    .max(100, 'Maximum items per page is 100')
    .optional(),
  defaultStatus: statusSchema.optional(),
  autoPublish: z.boolean('Auto-publish must be a boolean').optional(),
  emailNotifications: z
    .boolean('Email notifications must be a boolean')
    .optional(),
});

// ============================================
// Webhook Schemas
// ============================================

export const webhookSchema = z.object({
  event: z.enum(['created', 'updated', 'deleted'], {
    errorMap: () => ({ message: 'Invalid webhook event' }),
  }),
  data: z.record(z.any()), // Flexible data structure for webhook payloads
  timestamp: z
    .string()
    .datetime('Invalid timestamp format')
    .transform(val => new Date(val)),
  signature: z.string('Webhook signature must be a string').min(1),
});

// ============================================
// Complex Validation Examples
// ============================================

// TODO: Schema with conditional validation
export const conditionalSchema = z
  .object({
    type: z.enum(['premium', 'basic']),
    price: priceSchema,
    features: z.array(z.string()).optional(),
  })
  .refine(
    data => {
      if (data.type === 'premium') {
        return data.price >= 100;
      }
      return true;
    },
    {
      message: 'Premium items must have a price of at least 100',
      path: ['price'],
    }
  )
  .refine(
    data => {
      if (data.type === 'premium') {
        return data.features && data.features.length > 0;
      }
      return true;
    },
    {
      message: 'Premium items must have at least one feature',
      path: ['features'],
    }
  );

// TODO: Schema with custom validation
export const customValidationSchema = z
  .object({
    email: emailSchema,
    confirmEmail: emailSchema,
    password: z.string().min(8, 'Password must be at least 8 characters'),
    confirmPassword: z
      .string()
      .min(8, 'Confirm password must be at least 8 characters'),
  })
  .refine(data => data.email === data.confirmEmail, {
    message: 'Emails do not match',
    path: ['confirmEmail'],
  })
  .refine(data => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

// ============================================
// Advanced Validation Patterns
// ============================================

// TODO: Union schemas for different types
export const mediaSchema = z.discriminatedUnion('type', [
  z.object({
    type: z.literal('image'),
    url: z.string().url('Invalid image URL'),
    alt: z.string().min(1, 'Alt text is required for images'),
    width: z.number().positive().optional(),
    height: z.number().positive().optional(),
  }),
  z.object({
    type: z.literal('video'),
    url: z.string().url('Invalid video URL'),
    duration: z.number().positive('Duration must be positive'),
    thumbnail: z.string().url('Invalid thumbnail URL').optional(),
  }),
  z.object({
    type: z.literal('document'),
    url: z.string().url('Invalid document URL'),
    filename: z.string().min(1, 'Filename is required'),
    size: z.number().positive('File size must be positive'),
  }),
]);

// TODO: Recursive schema for nested data
export const categorySchema: z.ZodType<{
  id: string;
  name: string;
  children?: Array<{ id: string; name: string; children?: any }>;
}> = z.lazy(() =>
  z.object({
    id: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid category ID'),
    name: z.string().min(1, 'Category name is required'),
    children: z.array(categorySchema).optional(),
  })
);

// TODO: Transform schema for data normalization
export const normalizedInputSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, 'Title is required')
    .transform(val => val.charAt(0).toUpperCase() + val.slice(1).toLowerCase()),
  tags: z
    .string()
    .transform(val =>
      val
        .split(',')
        .map(tag => tag.trim().toLowerCase())
        .filter(Boolean)
    )
    .pipe(z.array(z.string().min(1)).max(10, 'Maximum 10 tags allowed')),
  phoneNumber: z
    .string()
    .transform(val => val.replace(/\D/g, '')) // Remove non-digits
    .pipe(z.string().regex(/^\d{10}$/, 'Phone number must be 10 digits')),
});

/**
 * NOTES FOR DEVELOPMENT:
 *
 * 1. Error Messages: Always provide clear, user-friendly error messages
 * 2. Transformations: Use .transform() to normalize data before validation
 * 3. Refinements: Use .refine() for complex validation logic that spans multiple fields
 * 4. Optional vs Required: Be explicit about what fields are required
 * 5. Defaults: Use .default() for fields that should have default values
 * 6. Reusability: Create base schemas and compose them for different use cases
 * 7. Performance: Keep validation schemas as simple as possible for better performance
 * 8. Type Safety: Leverage TypeScript inference from Zod schemas
 *
 * VALIDATION PATTERNS:
 * - Input sanitization: .trim(), .toLowerCase(), etc.
 * - Format validation: .regex(), .email(), .url(), .uuid()
 * - Range validation: .min(), .max(), .length()
 * - Type coercion: .transform() for string to number conversions
 * - Conditional validation: .refine() with custom logic
 * - Union types: z.union() or z.discriminatedUnion()
 * - Array validation: z.array() with element validation
 * - Object validation: z.object() with nested schemas
 *
 * COMMON FIELD PATTERNS:
 * - IDs: MongoDB ObjectId regex validation
 * - Emails: .email() with .toLowerCase()
 * - Passwords: .min() length with complexity rules
 * - URLs: .url() validation
 * - Dates: .datetime() or custom date formats
 * - Phone numbers: regex with normalization
 * - Names: .trim() with length limits
 * - Descriptions: length limits and optional
 * - Enums: z.enum() for predefined values
 * - Numbers: .min()/.max() with .positive()/.negative()
 *
 * SECURITY CONSIDERATIONS:
 * - Always validate and sanitize user input
 * - Use allowlists rather than blocklists for validation
 * - Limit string lengths to prevent DoS attacks
 * - Validate file types and sizes for uploads
 * - Escape special characters in search queries
 * - Use secure defaults (e.g., isPublished: false)
 */

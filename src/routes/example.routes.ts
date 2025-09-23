/**
 * ROUTES FOLDER
 *
 * This folder contains your Express route definitions that map HTTP endpoints to controllers.
 * Routes define the API structure and apply appropriate middleware for each endpoint.
 *
 * WHAT TO DO:
 * 1. Create route files for each major feature/entity (e.g., userRoutes.ts, productRoutes.ts)
 * 2. Import and use existing middleware (auth, validation, etc.)
 * 3. Import your controllers and connect them to routes
 * 4. Apply middleware in the correct order (validation -> auth -> controller)
 * 5. Document each route with JSDoc comments
 * 6. Group routes logically (public vs protected, CRUD operations, etc.)
 *
 * EXAMPLE STRUCTURE:
 */

import { Router } from 'express';
// TODO: Import your controller
// import { ExampleController } from '@controllers/exampleController.ts';

// TODO: Import your validation schemas
// import {
//   createExampleSchema,
//   updateExampleSchema,
//   exampleIdSchema,
//   paginationSchema,
// } from '@utils/validation.ts';

const router = Router();

// ============================================
// Public Routes (No Authentication Required)
// ============================================

/**
 * @route   GET /api/examples
 * @desc    Get all examples with pagination and filtering
 * @access  Public
 * @query   ?page=1&limit=10&status=active&search=term
 */
// TODO: Uncomment and implement
// router.get(
//   '/',
//   validate(paginationSchema),
//   ExampleController.getAll
// );

/**
 * @route   GET /api/examples/:id
 * @desc    Get example by ID
 * @access  Public
 * @params  id - Example ID (MongoDB ObjectId)
 */
// TODO: Uncomment and implement
// router.get(
//   '/:id',
//   validate(exampleIdSchema),
//   ExampleController.getById
// );

/**
 * @route   GET /api/examples/search
 * @desc    Search examples with advanced criteria
 * @access  Public
 * @query   ?q=search_term&status=active&priceMin=100&priceMax=500
 */
// TODO: Uncomment and implement
// router.get(
//   '/search',
//   ExampleController.search
// );

/**
 * @route   GET /api/examples/stats
 * @desc    Get public statistics
 * @access  Public
 */
// TODO: Uncomment and implement
// router.get(
//   '/stats',
//   ExampleController.getPublicStats
// );

// ============================================
// Protected Routes (Authentication Required)
// ============================================

/**
 * @route   POST /api/examples
 * @desc    Create a new example
 * @access  Private
 * @body    { name: string, email: string, price: number, ... }
 */
// TODO: Uncomment and implement
// router.post(
//   '/',
//   authenticateJWT,
//   validate(createExampleSchema),
//   ExampleController.create
// );

/**
 * @route   PUT /api/examples/:id
 * @desc    Update example by ID
 * @access  Private (Owner or Admin)
 * @params  id - Example ID
 * @body    { name?: string, email?: string, price?: number, ... }
 */
// TODO: Uncomment and implement
// router.put(
//   '/:id',
//   authenticateJWT,
//   validate(exampleIdSchema), // Validate params
//   validate(updateExampleSchema), // Validate body
//   ExampleController.update
// );

/**
 * @route   DELETE /api/examples/:id
 * @desc    Delete example by ID
 * @access  Private (Owner or Admin)
 * @params  id - Example ID
 */
// TODO: Uncomment and implement
// router.delete(
//   '/:id',
//   authenticateJWT,
//   validate(exampleIdSchema),
//   ExampleController.delete
// );

/**
 * @route   POST /api/examples/:id/favorite
 * @desc    Add example to user's favorites
 * @access  Private
 * @params  id - Example ID
 */
// TODO: Uncomment and implement
// router.post(
//   '/:id/favorite',
//   authenticateJWT,
//   validate(exampleIdSchema),
//   ExampleController.addToFavorites
// );

/**
 * @route   DELETE /api/examples/:id/favorite
 * @desc    Remove example from user's favorites
 * @access  Private
 * @params  id - Example ID
 */
// TODO: Uncomment and implement
// router.delete(
//   '/:id/favorite',
//   authenticateJWT,
//   validate(exampleIdSchema),
//   ExampleController.removeFromFavorites
// );

// ============================================
// Admin Routes (Authentication + Admin Role Required)
// ============================================

/**
 * @route   GET /api/examples/admin/all
 * @desc    Get all examples including hidden/deleted (Admin only)
 * @access  Private/Admin
 * @query   ?page=1&limit=10&includeDeleted=true
 */
// TODO: Uncomment and implement
// router.get(
//   '/admin/all',
//   authenticateJWT,
//   requireRole('admin'),
//   ExampleController.getAllForAdmin
// );

/**
 * @route   GET /api/examples/admin/stats
 * @desc    Get detailed statistics (Admin only)
 * @access  Private/Admin
 */
// TODO: Uncomment and implement
// router.get(
//   '/admin/stats',
//   authenticateJWT,
//   requireRole('admin'),
//   ExampleController.getDetailedStats
// );

/**
 * @route   PUT /api/examples/admin/:id/status
 * @desc    Change example status (Admin only)
 * @access  Private/Admin
 * @params  id - Example ID
 * @body    { status: 'active' | 'inactive' | 'pending' }
 */
// TODO: Uncomment and implement
// router.put(
//   '/admin/:id/status',
//   authenticateJWT,
//   requireRole('admin'),
//   validate(exampleIdSchema),
//   ExampleController.updateStatus
// );

/**
 * @route   POST /api/examples/admin/bulk-update
 * @desc    Bulk update multiple examples (Admin only)
 * @access  Private/Admin
 * @body    { ids: string[], updateData: UpdateExampleData }
 */
// TODO: Uncomment and implement
// router.post(
//   '/admin/bulk-update',
//   authenticateJWT,
//   requireRole('admin'),
//   ExampleController.bulkUpdate
// );

/**
 * @route   GET /api/examples/admin/export
 * @desc    Export examples data (Admin only)
 * @access  Private/Admin
 * @query   ?format=csv|json|xlsx&status=active&dateFrom=2024-01-01
 */
// TODO: Uncomment and implement
// router.get(
//   '/admin/export',
//   authenticateJWT,
//   requireRole('admin'),
//   ExampleController.exportData
// );

/**
 * @route   POST /api/examples/admin/:id/sync
 * @desc    Sync example with external service (Admin only)
 * @access  Private/Admin
 * @params  id - Example ID
 */
// TODO: Uncomment and implement
// router.post(
//   '/admin/:id/sync',
//   authenticateJWT,
//   requireRole('admin'),
//   validate(exampleIdSchema),
//   ExampleController.syncWithExternal
// );

/**
 * @route   POST /api/examples/admin/cleanup
 * @desc    Run data validation and cleanup (Admin only)
 * @access  Private/Admin
 */
// TODO: Uncomment and implement
// router.post(
//   '/admin/cleanup',
//   authenticateJWT,
//   requireRole('admin'),
//   ExampleController.cleanupData
// );

// ============================================
// File Upload Routes
// ============================================

/**
 * @route   POST /api/examples/:id/upload
 * @desc    Upload file/image for example
 * @access  Private (Owner or Admin)
 * @params  id - Example ID
 * @form-data file - File to upload
 */
// TODO: Uncomment and implement with file upload middleware
// import { fileUpload } from '@middlewares/customMiddleware.ts';
// router.post(
//   '/:id/upload',
//   authenticateJWT,
//   validate(exampleIdSchema),
//   fileUpload({
//     maxSize: 5 * 1024 * 1024, // 5MB
//     allowedTypes: ['image/jpeg', 'image/png', 'application/pdf'],
//     destination: 'uploads/examples'
//   }),
//   ExampleController.uploadFile
// );

// ============================================
// Special Routes (Webhooks, etc.)
// ============================================

/**
 * @route   POST /api/examples/webhook/external-service
 * @desc    Handle webhook from external service
 * @access  Public (but should validate webhook signature)
 */
// TODO: Uncomment and implement
// router.post(
//   '/webhook/external-service',
//   ExampleController.handleWebhook
// );

// TODO: Add middleware for specific route groups
// Example: Rate limiting for public endpoints
// import { rateLimit } from '@middlewares/customMiddleware.ts';
// router.use('/search', rateLimit({ windowMs: 15 * 60 * 1000, max: 100 }));

// TODO: Add API versioning if needed
// import { apiVersion } from '@middlewares/customMiddleware.ts';
// router.use(apiVersion('v1'));

export default router;

/**
 * NOTES FOR DEVELOPMENT:
 *
 * 1. Route Organization: Group related routes together with clear comments
 * 2. Middleware Order: Validation -> Authentication -> Authorization -> Controller
 * 3. Documentation: Use JSDoc comments for each route with @route, @desc, @access
 * 4. Validation: Apply appropriate validation schemas for params, query, and body
 * 5. Security: Use authentication and authorization middleware appropriately
 * 6. Error Handling: Controllers should handle errors, routes just define the path
 * 7. Consistency: Follow RESTful conventions where applicable
 * 8. Performance: Consider rate limiting and caching for appropriate routes
 *
 * REST CONVENTIONS:
 * - GET /resources - List all resources
 * - GET /resources/:id - Get specific resource
 * - POST /resources - Create new resource
 * - PUT /resources/:id - Update entire resource
 * - PATCH /resources/:id - Partially update resource
 * - DELETE /resources/:id - Delete resource
 *
 * COMMON PATTERNS:
 * - Nested resources: /users/:userId/posts
 * - Actions on resources: /posts/:id/publish
 * - Search endpoints: /posts/search?q=term
 * - Admin endpoints: /admin/posts
 * - Bulk operations: /posts/bulk-update
 * - File uploads: /posts/:id/upload
 * - Webhooks: /webhooks/service-name
 *
 * MIDDLEWARE PATTERNS:
 * - Public routes: No middleware
 * - Protected routes: authenticateJWT
 * - Admin routes: authenticateJWT + requireRole('admin')
 * - Validation: validate(schema) for all routes with input
 * - Rate limiting: rateLimit() for public endpoints
 * - File upload: fileUpload() for upload endpoints
 */

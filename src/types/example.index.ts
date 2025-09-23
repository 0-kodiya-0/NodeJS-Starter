/**
 * CENTRAL TYPES INDEX
 *
 * This file is the single source of truth for all TypeScript types in the application.
 * ALL types must be exported through this file to prevent duplicates and provide
 * a centralized import location.
 *
 * RULES:
 * 1. Every type file must export through this index
 * 2. Use "export * from" to re-export all types from each file
 * 3. TypeScript will error if there are duplicate type names
 * 4. Import all types from '@types' in your code
 * 5. Add new entity type files to the appropriate section below
 *
 * NAMING CONVENTION:
 * - Type files: {entity-name}.types.ts
 * - Example: user.types.ts, product.types.ts, order.types.ts
 */

// =================================================
// API & Response Handler Types
// =================================================
export * from './api.types';

// =================================================
// Common/Shared Types
// =================================================
export * from './common.types';

// =================================================
// Authentication & User Types (Keep these if using auth)
// =================================================
export * from './user.types';

// =================================================
// Business Entity Types (TODO: Add your entities here)
// =================================================
export * from './example.types';

// TODO: Uncomment and add your actual entity types as you create them
// export * from './product.types';
// export * from './order.types';
// export * from './category.types';
// export * from './customer.types';
// export * from './inventory.types';
// export * from './payment.types';
// export * from './shipping.types';
// export * from './review.types';
// export * from './notification.types';
// export * from './analytics.types';
// export * from './settings.types';

// =================================================
// Integration/External Service Types
// =================================================
// TODO: Add external service type files here
// export * from './stripe.types';
// export * from './sendgrid.types';
// export * from './aws.types';

/**
 * HOW TO ADD NEW TYPES:
 *
 * 1. Create your type file: types/{entity-name}.types.ts
 * 2. Define all your types in that file
 * 3. Add the export line above: export * from './{entity-name}.types';
 * 4. Import from '@types' in your code: import type { YourType } from '@types';
 *
 * EXAMPLE:
 *
 * // types/blog-post.types.ts
 * export interface IBlogPostDocument extends Document { ... }
 * export interface CreateBlogPostRequest { ... }
 * export interface BlogPostResponse { ... }
 *
 * // types/index.ts (this file)
 * export * from './blog-post.types';
 *
 * // controllers/blog-post.controller.ts
 * import type { CreateBlogPostRequest, BlogPostResponse } from '@types';
 */

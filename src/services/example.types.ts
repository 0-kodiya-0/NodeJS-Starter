/**
 * SERVICE TYPES FILE
 *
 * This file defines TypeScript interfaces and types for your services.
 * It provides type safety and better IDE support throughout your application.
 *
 * WHAT TO DO:
 * 2. Define request/response interfaces for API operations
 * 3. Create utility types for different use cases (creation, updates, etc.)
 *
 * EXAMPLE STRUCTURE:
 */

import type { IExampleDocument } from '@src/types';

// TODO: Define interfaces for API requests/responses
export interface IExampleRequest {
  name?: string;
  email?: string;
  price?: number;
  status?: 'active' | 'inactive' | 'pending';
  isPublished?: boolean;
  tags?: string[];
}

export interface CreateExampleData {
  name: string;
  email: string;
  price: number;
  status?: 'active' | 'inactive' | 'pending';
  isPublished?: boolean;
  tags?: string[];
}

export interface UpdateExampleData {
  name?: string;
  email?: string;
  price?: number;
  status?: 'active' | 'inactive' | 'pending';
  isPublished?: boolean;
  tags?: string[];
}

// TODO: Define response interfaces (without sensitive data)
export interface ExampleResponse {
  id: string;
  name: string;
  email: string;
  price: number;
  status: string;
  isPublished: boolean;
  tags: string[];
  createdAt: Date;
  updatedAt: Date;
}

// TODO: Define pagination interfaces (you can reuse existing ones)
export interface PaginationOptions {
  page?: number;
  limit?: number;
}

export interface PaginatedExamples {
  examples: IExampleDocument[];
  pagination: {
    currentPage: number;
    totalPages: number;
    totalItems: number;
    itemsPerPage: number;
  };
}

// TODO: Define filter/query interfaces for advanced searching
export interface ExampleFilters {
  status?: 'active' | 'inactive' | 'pending';
  isPublished?: boolean;
  priceMin?: number;
  priceMax?: number;
  tags?: string[];
  search?: string; // For text search across multiple fields
  dateFrom?: Date;
  dateTo?: Date;
}

// TODO: Define sort options
export interface ExampleSortOptions {
  sortBy?: 'name' | 'price' | 'createdAt' | 'updatedAt';
  sortOrder?: 'asc' | 'desc';
}

// TODO: Define aggregation result types if using MongoDB aggregation
export interface ExampleStats {
  totalItems: number;
  activeItems: number;
  inactiveItems: number;
  pendingItems: number;
  averagePrice: number;
  totalValue: number;
}

// TODO: Define utility types for different operations
export type ExampleCreateInput = Omit<
  IExampleDocument,
  '_id' | 'createdAt' | 'updatedAt'
>;
export type ExampleUpdateInput = Partial<
  Omit<IExampleDocument, '_id' | 'createdAt' | 'updatedAt'>
>;

// TODO: Define enum types for better type safety
export enum ExampleStatus {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
  PENDING = 'pending',
}

/**
 * NOTES FOR DEVELOPMENT:
 *
 * 1. Keep interfaces lean - only include fields that are actually used
 * 2. Use optional fields (?) appropriately for updates and partial data
 * 3. Separate concerns: Response interfaces for API
 * 4. Use utility types (Omit, Pick, Partial) to create variations efficiently
 * 5. Define enums for string literal types to improve type safety
 * 6. Include pagination and filtering types for complex queries
 * 7. Consider creating union types for different use cases
 * 8. Document complex types with JSDoc comments
 *
 * COMMON PATTERNS:
 * - CreateData: Required fields for creation
 * - UpdateData: Optional fields for updates
 * - Response: Public-facing data (no sensitive info)
 * - Filters: Query parameters for searching/filtering
 * - Stats: Aggregated data for analytics
 * - Request: Incoming data from API calls
 */

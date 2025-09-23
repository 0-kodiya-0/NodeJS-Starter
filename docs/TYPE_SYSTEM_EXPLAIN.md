# Types System Guide

This guide explains how to work with the centralized type system in this Node.js backend template. The type system follows a specific structure that prevents duplication and provides a single source of truth for all TypeScript interfaces and types.

## File Structure

```
types/
├── index.ts              # Central type exports - ALL types exported here
├── example.types.ts      # Example entity types (replace with your entities)
├── user.types.ts         # User entity types (if using auth)
├── common.types.ts       # Shared/common types across entities
└── api.types.ts          # API-specific types (responses, errors, etc.)
```

## Naming Convention

All type files follow the pattern: `{entity-name}.types.ts`

Examples:

- `user.types.ts` - User-related types
- `product.types.ts` - Product-related types  
- `order.types.ts` - Order-related types
- `payment.types.ts` - Payment-related types
- `common.types.ts` - Shared utility types
- `api.types.ts` - API response/request types

## Central Export System (types/index.ts)

**CRITICAL**: All types must be exported through `types/index.ts`. This provides several benefits:

1. **Prevents Duplicates** - TypeScript will error if you try to export two items with the same name
2. **Single Import Source** - Import all types from `@types` instead of individual files
3. **Easy Refactoring** - Change exports in one place
4. **Type Discovery** - Developers can see all available types in one file

### Structure of index.ts

```typescript
// types/index.ts

// =================================================
// API & Common Types
// =================================================
export * from './api.types';
export * from './common.types';

// =================================================
// Entity Types
// =================================================
export * from './user.types';
export * from './product.types';
export * from './order.types';

// =================================================
// Feature-Specific Types  
// =================================================
export * from './payment.types';
export * from './notification.types';

// Add new entity types here as you create them
```

## Type Categories

### 1. Document Interfaces (Database Models)

These extend Mongoose's `Document` interface and represent database collections:

```typescript
// types/product.types.ts
import type { Document } from 'mongoose';
import type mongoose from 'mongoose';

export interface IProductDocument extends Document {
  _id: mongoose.Types.ObjectId;
  name: string;
  description: string;
  price: number;
  category: string;
  status: 'active' | 'inactive' | 'draft';
  tags: string[];
  createdBy: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
  
  // Instance methods defined in schema
  calculateDiscount(percentage: number): number;
  isAvailable(): boolean;
}
```

**Naming**: `I{Entity}Document`

### 2. Request/Response Interfaces

These define the shape of API requests and responses:

```typescript
// Request data (what comes from client)
export interface CreateProductRequest {
  name: string;
  description?: string;
  price: number;
  category: string;
  tags?: string[];
}

export interface UpdateProductRequest {
  name?: string;
  description?: string;
  price?: number;
  category?: string;
  status?: 'active' | 'inactive' | 'draft';
  tags?: string[];
}

// Response data (what goes to client - NO sensitive info)
export interface ProductResponse {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  status: string;
  tags: string[];
  createdBy: string;
  createdAt: Date;
  updatedAt: Date;
}
```

**Naming**:

- Requests: `{Operation}{Entity}Request`
- Responses: `{Entity}Response`

### 3. Service Data Interfaces

These define data passed between services:

```typescript
export interface CreateProductData {
  name: string;
  description?: string;
  price: number;
  category: string;
  tags?: string[];
  createdBy: string; // Added by service layer
}

export interface UpdateProductData {
  name?: string;
  description?: string;
  price?: number;
  category?: string;
  status?: 'active' | 'inactive' | 'draft';
  tags?: string[];
  updatedBy: string; // Added by service layer
}
```

**Naming**: `{Operation}{Entity}Data`

### 4. Utility Types

Derived types using TypeScript utility types:

```typescript
// Create type without generated fields
export type ProductCreateInput = Omit<IProductDocument, '_id' | 'createdAt' | 'updatedAt' | 'createdBy'>;

// Update type with all optional fields
export type ProductUpdateInput = Partial<Omit<IProductDocument, '_id' | 'createdAt' | 'updatedAt'>>;

// Public fields only
export type ProductPublic = Omit<ProductResponse, 'createdBy'>;
```

### 5. Pagination & Filtering Types

Reusable types for list operations:

```typescript
export interface ProductFilters {
  status?: 'active' | 'inactive' | 'draft';
  category?: string;
  priceMin?: number;
  priceMax?: number;
  tags?: string[];
  search?: string;
  createdBy?: string;
  dateFrom?: Date;
  dateTo?: Date;
}

export interface ProductSortOptions {
  sortBy?: 'name' | 'price' | 'createdAt' | 'updatedAt';
  sortOrder?: 'asc' | 'desc';
}

export interface PaginatedProductsResponse {
  products: ProductResponse[];
  pagination: {
    currentPage: number;
    totalPages: number;
    totalItems: number;
    itemsPerPage: number;
  };
}
```

### 6. Enums and Constants

Type-safe enums for predefined values:

```typescript
export enum ProductStatus {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
  DRAFT = 'draft'
}

export enum ProductCategory {
  ELECTRONICS = 'electronics',
  CLOTHING = 'clothing',
  BOOKS = 'books',
  HOME = 'home'
}
```

## How to Add New Types

### Step 1: Create Type File

Create a new file following the naming convention:

```typescript
// types/order.types.ts
import type { Document } from 'mongoose';
import type mongoose from 'mongoose';

export interface IOrderDocument extends Document {
  _id: mongoose.Types.ObjectId;
  orderNumber: string;
  userId: mongoose.Types.ObjectId;
  items: OrderItem[];
  totalAmount: number;
  status: OrderStatus;
  createdAt: Date;
  updatedAt: Date;
}

export interface OrderItem {
  productId: mongoose.Types.ObjectId;
  quantity: number;
  price: number;
}

export interface CreateOrderRequest {
  items: {
    productId: string;
    quantity: number;
  }[];
}

export interface OrderResponse {
  id: string;
  orderNumber: string;
  userId: string;
  items: OrderItem[];
  totalAmount: number;
  status: string;
  createdAt: Date;
  updatedAt: Date;
}

export enum OrderStatus {
  PENDING = 'pending',
  CONFIRMED = 'confirmed',
  SHIPPED = 'shipped',
  DELIVERED = 'delivered',
  CANCELLED = 'cancelled'
}
```

### Step 2: Add to Central Index

Add the export to `types/index.ts`:

```typescript
// types/index.ts

// =================================================
// Entity Types
// =================================================
export * from './user.types';
export * from './product.types';
export * from './order.types';      // ← Add your new types here
```

### Step 3: Use in Your Code

Import from the centralized location:

```typescript
// services/order.service.ts
import type { 
  IOrderDocument, 
  CreateOrderRequest, 
  OrderResponse,
  OrderStatus 
} from '@types';

// controllers/order.controller.ts
import type { CreateOrderRequest, OrderResponse } from '@types';

// models/order.model.ts
import type { IOrderDocument } from '@types';
```

## Best Practices

### 1. Type Naming Consistency

- **Documents**: `I{Entity}Document`
- **Requests**: `{Operation}{Entity}Request`
- **Responses**: `{Entity}Response`
- **Service Data**: `{Operation}{Entity}Data`
- **Enums**: `{Entity}{Property}` (e.g., `UserRole`, `ProductStatus`)

### 2. Field Guidelines

**Document Interfaces (Database)**:

- Include all database fields
- Use Mongoose types (`mongoose.Types.ObjectId`)
- Include instance methods from schema
- Always extend `Document`

**Request Interfaces (API Input)**:

- Only fields that can be sent by client
- Use string for IDs (client sends strings)
- Mark optional fields appropriately
- No generated fields (createdAt, etc.)

**Response Interfaces (API Output)**:

- Only safe fields for client
- Use string for IDs (easier for client)
- No sensitive information
- Include metadata if needed

**Service Data Interfaces**:

- Fields after processing/validation
- May include server-added fields
- Used between service layers

### 3. Common Patterns

```typescript
// Extend base interfaces for variations
export interface BaseEntity {
  id: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface ProductResponse extends BaseEntity {
  name: string;
  price: number;
  // ... other fields
}

// Use utility types for variations
export type ProductCreateInput = Omit<IProductDocument, '_id' | 'createdAt' | 'updatedAt'>;
export type ProductUpdateInput = Partial<ProductCreateInput>;

// Create discriminated unions for polymorphic data
export type NotificationData = 
  | { type: 'order'; orderId: string; }
  | { type: 'payment'; paymentId: string; amount: number; }
  | { type: 'system'; message: string; };
```

### 4. Error Prevention

The centralized export system prevents:

```typescript
// ❌ This would cause a TypeScript error due to duplicate exports
// types/user.types.ts
export interface UserData { ... }

// types/product.types.ts  
export interface UserData { ... }  // ← Duplicate name!

// types/index.ts
export * from './user.types';
export * from './product.types';  // ← Error: Duplicate identifier 'UserData'
```

## Migration Guide

If you have existing types in individual files:

### Before (Scattered Types)

```typescript
// controllers/user.controller.ts
interface UserCreateRequest { ... }

// services/user.service.ts  
interface UserData { ... }

// models/user.model.ts
interface IUser { ... }
```

### After (Centralized Types)

```typescript
// types/user.types.ts
export interface CreateUserRequest { ... }
export interface UserServiceData { ... }
export interface IUserDocument { ... }

// types/index.ts
export * from './user.types';

// All files now import from @types
import type { CreateUserRequest, UserServiceData, IUserDocument } from '@types';
```

This centralized system ensures type safety, prevents duplication, and makes your codebase more maintainable as it grows.

# Node.js Backend Server Template

A production-ready Node.js backend server template with TypeScript, MongoDB, JWT authentication, and comprehensive infrastructure setup. This template provides a solid foundation for building scalable REST APIs with proper error handling, validation, logging, and testing.

## Features

- **TypeScript** - Full type safety and modern JavaScript features
- **MongoDB** - Database with Mongoose ODM and connection management
- **JWT Authentication** - Secure authentication with cookie and header support
- **Input Validation** - Comprehensive validation using Zod schemas
- **Error Handling** - Centralized error management with custom error types
- **Logging** - Structured logging with Winston
- **Testing** - Complete test setup with Vitest and supertest
- **Environment Management** - Robust configuration with validation
- **Process Management** - Graceful shutdown and cleanup
- **Development Tools** - Hot reload, memory database, and debugging support

## Project Structure

```
src/
├── config/                 # Configuration files
│   ├── database.config.types.ts
│   ├── env.config.ts
│   ├── express.config.ts
│   ├── mongodb.config.ts
│   └── passport.config.ts
├── controllers/            # Request handlers (TODO: Implement your controllers)
│   └── example.controller.ts
├── middlewares/            # Express middleware
│   ├── auth.ts            # JWT authentication (ready to use)
│   ├── validation.ts      # Request validation (ready to use)
│   └── custom.middleware.ts
├── models/                 # Database models (TODO: Implement your models)
│   ├── example.model.ts
│   └── example.types.ts
├── routes/                 # API routes (TODO: Implement your routes)
│   └── example.routes.ts
├── services/               # Business logic (TODO: Implement your services)
│   └── example.service.ts
├── types/                  # TypeScript type definitions
│   ├── index.ts           # Central type exports
│   └── example.types.ts   # Example entity types
├── utils/                  # Utility functions (ready to use)
│   ├── boot.ts
│   ├── logger.ts
│   ├── process-cleanup.ts
│   ├── response-handlers.ts
│   └── validation.schemas.ts
├── tests/                  # Test files
│   ├── test.base.ts
│   └── setup.env.ts
└── index.ts               # Application entry point
```

## Naming Conventions

This project follows specific naming conventions:

- **Files**: `{name}.{special-type}.{ext}` (kebab-case)
  - Controllers: `user.controller.ts`
  - Services: `user.service.ts`
  - Models: `user.model.ts`
  - Types: `user.types.ts`
  - Routes: `user.routes.ts`
  - Tests: `user.controller.test.ts`

- **Types**: All types are centralized in `types/index.ts` to prevent duplicates and provide easy access

## Getting Started

### Prerequisites

- Node.js (v18 or higher)
- MongoDB (or use the built-in memory database for development)
- pnpm, npm, or yarn

### Installation

1. Clone this template:

```bash
git clone https://github.com/0-kodiya-0/NodeJS-Starter.git
cd your-project-name
```

2. Install dependencies:

```bash
npm install
```

3. Set up environment variables:

```bash
cp .env.example .env
```

Edit `.env` with your configuration:

```env
NODE_ENV=development
PORT=5000
JWT_SECRET=your-super-secret-jwt-key
FRONTEND_URL=http://localhost:3000
MONGODB_URI=mongodb://localhost:27017/your-database
USE_MEMORY_DB=false
```

4. Start development server:

```bash
npm run dev
```

The server will start at `http://localhost:5000`

## Quick Start Guide

### 1. Define Your Entity Types

Create your entity types in `types/{entity}.types.ts`:

```typescript
// types/product.types.ts
import type { Document } from 'mongoose';
import type mongoose from 'mongoose';

export interface IProductDocument extends Document {
  _id: mongoose.Types.ObjectId;
  name: string;
  price: number;
  status: 'active' | 'inactive';
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateProductData {
  name: string;
  price: number;
  status?: 'active' | 'inactive';
}

export interface ProductResponse {
  id: string;
  name: string;
  price: number;
  status: string;
  createdAt: Date;
  updatedAt: Date;
}
```

Add to `types/index.ts`:

```typescript
export * from './product.types';
```

### 2. Create Your Model

Define your Mongoose schema in `models/{entity}.model.ts`:

```typescript
// models/product.model.ts
import mongoose, { Schema } from 'mongoose';
import type { IProductDocument } from '@types';

const productSchema = new Schema<IProductDocument>(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      maxlength: [100, 'Name cannot exceed 100 characters'],
    },
    price: {
      type: Number,
      required: [true, 'Price is required'],
      min: [0, 'Price cannot be negative'],
    },
    status: {
      type: String,
      enum: ['active', 'inactive'],
      default: 'active',
    },
  },
  {
    timestamps: true,
  }
);

productSchema.index({ name: 1, status: 1 });

export const Product = mongoose.model<IProductDocument>(
  'Product',
  productSchema
);
```

### 3. Create Validation Schemas

Add validation schemas in `utils/validation.schemas.ts`:

```typescript
export const createProductSchema = z.object({
  name: z.string().min(1, 'Name is required').max(100, 'Name too long'),
  price: z.number().min(0, 'Price cannot be negative'),
  status: z.enum(['active', 'inactive']).optional(),
});
```

### 4. Implement Your Service

Create business logic in `services/{entity}.service.ts`:

```typescript
// services/product.service.ts
import { Product } from '@models/product.model';
import type { CreateProductData, ProductResponse } from '@types';

export class ProductService {
  static async create(data: CreateProductData): Promise<ProductResponse> {
    const product = new Product(data);
    await product.save();

    return {
      id: product._id.toString(),
      name: product.name,
      price: product.price,
      status: product.status,
      createdAt: product.createdAt,
      updatedAt: product.updatedAt,
    };
  }
}
```

### 5. Create Your Controller

Handle HTTP requests in `controllers/{entity}.controller.ts`:

```typescript
// controllers/product.controller.ts
import type { Request, Response, NextFunction } from 'express';
import { ProductService } from '@services/product.service';
import { JsonSuccess } from '@types';
import { asyncHandler } from '@utils/response-handlers';

export class ProductController {
  static create = asyncHandler(
    async (req: Request, _res: Response, next: NextFunction) => {
      const product = await ProductService.create(req.body);

      next(
        new JsonSuccess(
          {
            message: 'Product created successfully',
            data: { product },
          },
          201
        )
      );
    }
  );
}
```

### 6. Define Your Routes

Set up routes in `routes/{entity}.routes.ts`:

```typescript
// routes/product.routes.ts
import { Router } from 'express';
import { ProductController } from '@controllers/product.controller';
import { validate } from '@middlewares/validation';
import { createProductSchema } from '@utils/validation.schemas';

const router = Router();

router.post('/', validate(createProductSchema), ProductController.create);

export default router;
```

### 7. Add Routes to Express Config

Update `config/express.config.ts`:

```typescript
import productRoutes from '@routes/product.routes';

// Add in the routes section:
app.use('/api/products', productRoutes);
```

## Available Scripts

- `npm run dev` - Start development server with hot reload
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm test` - Run tests
- `npm test:watch` - Run tests in watch mode
- `npm run lint` - Run ESLint
- `npm run type-check` - Run TypeScript compiler check

## Environment Variables

### Required

- `JWT_SECRET` - Secret key for JWT token signing
- `FRONTEND_URL` - Frontend URL for CORS configuration

### Conditionally Required

- `MONGODB_URI` - MongoDB connection string (required if USE_MEMORY_DB=false)

### Optional

- `NODE_ENV` - Environment (development/production/test)
- `PORT` - Server port (default: 5000)
- `USE_MEMORY_DB` - Use in-memory MongoDB for development (default: false)

## Authentication

The template includes JWT authentication with:

- Cookie-based and header-based token support
- User registration and login endpoints
- Protected route middleware
- Role-based access control
- Secure token management

### Using Authentication

1. **Protect Routes**:

```typescript
import { authenticateJWT } from '@middlewares/auth';

router.get('/protected', authenticateJWT, YourController.method);
```

2. **Require Admin Role**:

```typescript
import { requireRole } from '@middlewares/validation';

router.get(
  '/admin',
  authenticateJWT,
  requireRole('admin'),
  AdminController.method
);
```

## Error Handling

The template includes comprehensive error handling:

- Custom error classes (ValidationError, AuthError, NotFoundError, etc.)
- Centralized error handling middleware
- Consistent error response format
- Detailed logging for debugging

## Testing

Complete testing setup with:

- Vitest for fast unit and integration tests
- Supertest for API endpoint testing
- In-memory MongoDB for isolated tests
- Test utilities and helpers

Run tests:

```bash
npm test
```

## Deployment

### Production Build

```bash
npm run build
npm start
```

### Environment Setup

Ensure production environment variables are set:

- `NODE_ENV=production`
- `JWT_SECRET` (strong secret key)
- `MONGODB_URI` (production database)
- `FRONTEND_URL` (production frontend URL)

## Contributing

1. Follow the established naming conventions
2. Add types to the centralized types system
3. Include comprehensive validation schemas
4. Write tests for new functionality
5. Update documentation as needed

## License

Apache License 2.0

/**
 * MODELS FOLDER
 *
 * This folder contains your Mongoose models and schemas that define the structure
 * of your MongoDB collections. Each model represents a collection in your database.
 *
 * WHAT TO DO:
 * 1. Create model files for each entity (e.g., User.ts, Product.ts, Order.ts)
 * 2. Create corresponding type files (e.g., User.types.ts, Product.types.ts)
 * 3. Use Mongoose Schema with proper validation, indexing, and middleware
 * 4. Export both the model and types for use in services and controllers
 * 5. Follow the existing patterns from the User model for consistency
 *
 * FEATURES TO INCLUDE:
 * - Input validation with custom error messages
 * - Indexes for frequently queried fields
 * - Pre/post middleware for data processing
 * - Instance methods for complex operations
 * - Proper TypeScript interfaces
 *
 * EXAMPLE STRUCTURE:
 */

import mongoose, { Schema } from 'mongoose';
// TODO: Import your custom types
// import type { IExampleDocument } from './Example.types';

// TODO: Define your schema based on your data requirements
const exampleSchema = new Schema(
  {
    // Example field - replace with your actual fields
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      maxlength: [100, 'Name cannot exceed 100 characters'],
      minlength: [1, 'Name is required'],
    },
    // Example email field
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
        'Please provide a valid email address',
      ],
    },
    // Example number field
    price: {
      type: Number,
      required: [true, 'Price is required'],
      min: [0, 'Price cannot be negative'],
    },
    // Example enum field
    status: {
      type: String,
      enum: {
        values: ['active', 'inactive', 'pending'],
        message: 'Status must be either active, inactive, or pending',
      },
      default: 'pending',
    },
    // Example boolean field
    isPublished: {
      type: Boolean,
      default: false,
    },
    // Example array field
    tags: {
      type: [String],
      default: [],
    },
    // Example reference to another model
    // createdBy: {
    //   type: Schema.Types.ObjectId,
    //   ref: 'User',
    //   required: true,
    // },
  },
  {
    timestamps: true, // Automatically adds createdAt and updatedAt
  }
);

// TODO: Add indexes for fields you'll query frequently
exampleSchema.index({ email: 1 }); // Unique index
exampleSchema.index({ status: 1, createdAt: -1 }); // Compound index
// exampleSchema.index({ location: '2dsphere' }); // Geospatial index example

// TODO: Add pre-save middleware if needed
exampleSchema.pre('save', async function (next) {
  // Example: Hash sensitive data, validate business rules, etc.
  // Only run if field is modified
  if (!this.isModified('someField')) return next();

  try {
    // TODO: Add your pre-save logic here
    // Example: this.someField = await hashData(this.someField);
    next();
  } catch (error) {
    next(error as Error);
  }
});

// TODO: Add instance methods for complex operations
exampleSchema.methods.customMethod = function () {
  // Example: return formatted data, perform calculations, etc.
  return {
    id: this._id.toString(),
    name: this.name,
    // Add other formatted fields
  };
};

// TODO: Add static methods for complex queries
exampleSchema.statics.findByStatus = function (status: string) {
  return this.find({ status, isPublished: true });
};

// TODO: Add virtual properties if needed
exampleSchema.virtual('fullInfo').get(function () {
  return `${this.name} - ${this.status}`;
});

// TODO: Export your model with proper typing
// export const Example = mongoose.model<IExampleDocument>('Example', exampleSchema);

/**
 * NOTES FOR DEVELOPMENT:
 *
 * 1. Validation: Use built-in validators and custom validation functions
 * 2. Indexes: Add indexes for fields used in queries, sorts, and aggregations
 * 3. Middleware: Use pre/post hooks for data processing and side effects
 * 4. Methods: Instance methods for document-specific operations
 * 5. Statics: Static methods for model-level operations
 * 6. Virtuals: For computed properties that don't need to be stored
 * 7. Populate: Use refs for relationships between collections
 * 8. Aggregation: Consider aggregation pipelines for complex queries
 *
 * COMMON PATTERNS:
 * - Soft delete: Add 'deletedAt' field instead of actually deleting
 * - Audit trails: Track who created/updated records and when
 * - Versioning: Track version numbers for optimistic locking
 * - Status workflows: Use enums for status fields with clear transitions
 */

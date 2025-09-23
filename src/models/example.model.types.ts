/**
 * MODEL TYPES FILE
 *
 * This file defines TypeScript interfaces and types for your Mongoose models.
 * It provides type safety and better IDE support throughout your application.
 *
 * WHAT TO DO:
 * 1. Create interfaces that extend Mongoose Document for each model
 *
 * EXAMPLE STRUCTURE:
 */

import type { Document } from 'mongoose';
import type mongoose from 'mongoose';

// TODO: Define your main document interface
export interface IExampleDocument extends Document {
  _id: mongoose.Types.ObjectId;
  name: string;
  email: string;
  price: number;
  status: 'active' | 'inactive' | 'pending';
  isPublished: boolean;
  tags: string[];
  createdAt: Date;
  updatedAt: Date;

  // TODO: Add any instance methods defined in your schema
  customMethod(): any;
}

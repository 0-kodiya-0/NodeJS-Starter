/**
 * CONTROLLERS FOLDER
 *
 * This folder contains all your API route controllers. Controllers handle HTTP requests,
 * validate input data, call appropriate services, and return responses.
 *
 * WHAT TO DO:
 * 1. Create controller files for each major feature/entity (e.g., userController.ts, productController.ts)
 * 2. Import and use the existing utilities:
 *    - asyncHandler from '@utils/responseHandlers.ts' for error handling
 *    - JsonSuccess for success responses
 *    - Custom error classes (ValidationError, NotFoundError, etc.) from '@types'
 *    - logger from '@utils/logger.ts' for logging
 * 3. Follow the pattern: validate input -> call service -> return response
 * 4. Keep controllers thin - business logic should be in services
 *
 * EXAMPLE STRUCTURE:
 */

import type { Request, Response, NextFunction } from 'express';
import { JsonSuccess, NotFoundError } from '@types';
import { logger } from '@utils/logger.ts';
import { asyncHandler } from '@src/utils/response.handlers';
// TODO: Import your service classes
// import { ExampleService } from '@services/exampleService.ts';

export class ExampleController {
  /**
   * Get all items
   * GET /api/example
   */
  static getAll = asyncHandler(
    async (req: Request, _res: Response, next: NextFunction) => {
      // TODO: Add pagination support using existing pagination schema
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 10;

      // TODO: Call your service method
      // const result = await ExampleService.getAll({ page, limit });

      logger.info(`Retrieved items for page ${page}, limit ${limit}`);

      next(
        new JsonSuccess({
          message: 'Items retrieved successfully',
          // data: result,
        })
      );
    }
  );

  /**
   * Get item by ID
   * GET /api/example/:id
   */
  static getById = asyncHandler(
    async (req: Request, _res: Response, next: NextFunction) => {
      const { id } = req.params;

      // TODO: Validate ID format using existing idParamSchema if needed
      // TODO: Call your service method
      // const item = await ExampleService.getById(id);

      // if (!item) {
      //   throw new NotFoundError('Item not found');
      // }

      logger.info(`Retrieved item: ${id}`);

      next(
        new JsonSuccess({
          message: 'Item retrieved successfully',
          // data: { item },
        })
      );
    }
  );

  /**
   * Create new item
   * POST /api/example
   */
  static create = asyncHandler(
    async (req: Request, _res: Response, next: NextFunction) => {
      // TODO: Request body should already be validated by middleware
      const itemData = req.body;

      // TODO: Call your service method
      // const newItem = await ExampleService.create(itemData);

      logger.info(`Created new item`);

      next(
        new JsonSuccess(
          {
            message: 'Item created successfully',
            // data: { item: newItem },
          },
          201
        )
      );
    }
  );

  /**
   * Update item
   * PUT /api/example/:id
   */
  static update = asyncHandler(
    async (req: Request, _res: Response, next: NextFunction) => {
      const { id } = req.params;
      const updateData = req.body;

      // TODO: Call your service method
      // const updatedItem = await ExampleService.update(id, updateData);

      logger.info(`Updated item: ${id}`);

      next(
        new JsonSuccess({
          message: 'Item updated successfully',
          // data: { item: updatedItem },
        })
      );
    }
  );

  /**
   * Delete item
   * DELETE /api/example/:id
   */
  static delete = asyncHandler(
    async (req: Request, _res: Response, next: NextFunction) => {
      const { id } = req.params;

      // TODO: Call your service method
      // const deletedItem = await ExampleService.delete(id);

      logger.info(`Deleted item: ${id}`);

      next(
        new JsonSuccess({
          message: 'Item deleted successfully',
          // data: { deletedItem },
        })
      );
    }
  );
}

// TODO: Export individual methods if needed
export const {
  getAll,
  getById,
  create,
  update,
  delete: deleteItem,
} = ExampleController;

import express from 'express';
import cors from 'cors';
import { getPort, getFrontendUrl, getNodeEnv } from '@config/env.config.ts';
// TODO: Import your route modules here
// import exampleRoutes from '@routes/exampleRoutes.ts';
import {
  jwtErrorHandler,
  mongoErrorHandler,
  successHandler,
  errorHandler,
  notFoundHandler,
} from '@src/utils/response.handlers';
import { processCleanup } from '@src/utils/process.cleanup';
import { logger } from '@utils/logger.ts';
import cookieParser from 'cookie-parser';
import expressWinston from 'express-winston';

const app = express();

export async function startServer(port?: number) {
  const PORT = getPort();

  if (!port) {
    port = PORT;
  }

  // CORS configuration - Update the origin URL as needed
  app.use(
    cors({
      origin: getFrontendUrl(),
      credentials: true,
      methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization'],
    })
  );

  // Middleware setup
  app.use(cookieParser());
  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true, limit: '10mb' }));

  // Development logging
  if (getNodeEnv() === 'development') {
    app.use(
      expressWinston.logger({
        winstonInstance: logger,
        meta: false,
        msg: 'HTTP {{req.method}} {{req.url}} {{res.statusCode}} {{res.responseTime}}ms',
        expressFormat: false,
        colorize: false,
        ignoreRoute: req => {
          return req.url === '/api/health';
        },
      })
    );
  }

  // Health check endpoint
  app.get('/api/health', (_req, res) => {
    res.json({
      status: 'OK',
      timestamp: new Date().toISOString(),
      environment: getNodeEnv(),
      // TODO: Update these properties based on your application type
      auth: 'JWT-based with cookies', // Update if using different auth
      database: 'MongoDB with Mongoose', // Update if using different DB
      // Add other relevant system information
    });
  });

  // TODO: Add your API routes here
  // Example:
  // app.use('/api/users', userRoutes);
  // app.use('/api/products', productRoutes);
  // app.use('/api/orders', orderRoutes);

  // Add a default route for API documentation or welcome message
  app.get('/api', (_req, res) => {
    res.json({
      message: 'Welcome to the API',
      version: '1.0.0',
      documentation: '/api/docs', // TODO: Add API documentation endpoint
      health: '/api/health',
      // TODO: List your main API endpoints here
      endpoints: {
        // example: '/api/example'
      },
    });
  });

  // Error handling middleware (keep this order)
  app.use(jwtErrorHandler);
  app.use(mongoErrorHandler);
  app.use(successHandler);
  app.use(errorHandler);
  app.use(notFoundHandler);

  try {
    const server = app.listen(port, () => {
      logger.info(`Server running on port ${port}`);
      logger.info(`Health check: http://localhost:${port}/api/health`);
      logger.info(`API docs: http://localhost:${port}/api`);
      logger.info(`JWT authentication configured`); // TODO: Update if using different auth
      logger.info(`Environment: ${getNodeEnv()}`);
      logger.info(`CORS enabled for: ${getFrontendUrl()}`);
    });

    processCleanup.registerServer('main-server', server);

    return server;
  } catch (error) {
    logger.error('Failed to start server:', error);
    process.exit(1);
  }
}

export default app;

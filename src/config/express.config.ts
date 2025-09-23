import express from 'express';
import cors from 'cors';
import { getPort, getFrontendUrl, getNodeEnv } from '@config/env.config.ts';
import authRoutes from '@routes/auth.routes';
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

  app.use(
    cors({
      origin: getFrontendUrl(),
      credentials: true,
      methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization'],
    })
  );

  app.use(cookieParser());
  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true, limit: '10mb' }));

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

  app.get('/api/health', (_req, res) => {
    res.json({
      status: 'OK',
      timestamp: new Date().toISOString(),
      environment: getNodeEnv(),
      auth: 'JWT-based with cookies',
      database: 'MongoDB with Mongoose',
    });
  });

  app.use('/api/auth', authRoutes);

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
      logger.info(`JWT authentication configured`);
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

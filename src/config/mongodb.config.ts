import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import {
  getMongoUri,
  useMemoryDB,
  getMemoryDBName,
  getMemoryDBPath,
  getMemoryDBPort,
  getMemoryDBVersion,
  getNodeEnv,
} from './env.config.ts';
import { logger } from '@utils/logger.ts';
import { processCleanup } from '@src/utils/process.cleanup.ts';
import { DatabaseConnectionError } from './database.config.types.ts';

let isInitialized = false;
let memoryServer: MongoMemoryServer | null = null;

const initializeMemoryDB = async (): Promise<string> => {
  try {
    logger.info('Starting MongoDB Memory Server...');

    memoryServer = await MongoMemoryServer.create({
      instance: {
        dbName: getMemoryDBName(),
        dbPath: getMemoryDBPath(),
        port: getMemoryDBPort(),
      },
      binary: {
        version: getMemoryDBVersion(),
      },
    });

    const uri = memoryServer.getUri();
    logger.info(`MongoDB Memory Server started at: ${uri}`);

    processCleanup.registerCleanup({
      id: 'memory-db-server',
      type: 'custom',
      cleanup: async () => {
        if (memoryServer) {
          logger.info('Stopping MongoDB Memory Server...');
          await memoryServer.stop();
          memoryServer = null;
          logger.info('MongoDB Memory Server stopped');
        }
      },
    });

    return uri;
  } catch (error) {
    logger.error('Failed to start MongoDB Memory Server:', error);
    throw new DatabaseConnectionError(
      'Failed to start in-memory database server',
      error as Error
    );
  }
};

export const initializeDB = async (): Promise<mongoose.Connection> => {
  try {
    if (isInitialized && mongoose.connection.readyState === 1) {
      return mongoose.connection;
    }

    let mongoURI: string;

    if (useMemoryDB() && getNodeEnv() !== 'production') {
      mongoURI = await initializeMemoryDB();
      logger.info('Using MongoDB Memory Server for database connection');
    } else {
      mongoURI = getMongoUri();
      logger.info('Using external MongoDB for database connection');
    }

    await mongoose.connect(mongoURI, {
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 30000,
      socketTimeoutMS: 45000,
      retryWrites: true,
      retryReads: true,
    });

    processCleanup.registerDatabaseConnection('main-db', mongoose.connection);

    isInitialized = true;
    logger.info(
      `MongoDB database connected successfully${useMemoryDB() ? ' (Memory Server)' : ''}`
    );

    return mongoose.connection;
  } catch (error) {
    logger.error('Database connection error:', error);
    throw new DatabaseConnectionError(
      'Failed to connect to database',
      error as Error
    );
  }
};

export const getConnection = (): mongoose.Connection => {
  if (!isInitialized || mongoose.connection.readyState !== 1) {
    throw new DatabaseConnectionError(
      'Database connection is not available. Call initializeDB() first.'
    );
  }
  return mongoose.connection;
};

export const isConnected = (): boolean => {
  return isInitialized && mongoose.connection.readyState === 1;
};

export const getMemoryServer = (): MongoMemoryServer | null => {
  return memoryServer;
};

export const closeConnection = async (): Promise<void> => {
  try {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.connection.close();
      logger.info('Mongoose connection closed');
    }

    if (memoryServer) {
      await memoryServer.stop();
      memoryServer = null;
      logger.info('MongoDB Memory Server stopped');
    }

    isInitialized = false;
    logger.info('Database connection cleanup completed');
  } catch (error) {
    logger.error('Error closing database connection:', error);
    throw error;
  }
};

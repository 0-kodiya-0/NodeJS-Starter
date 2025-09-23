import { afterAll } from 'vitest';
import testBase from './test.base';

// Override for test environment
process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'testEnvironmentJwtSecretKey';
process.env.USE_MEMORY_DB = 'true';

afterAll(async () => {
  await testBase.resetDatabase(true);
});

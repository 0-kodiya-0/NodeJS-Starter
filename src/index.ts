import { getNodeEnv } from '@config/env.config.ts';
import { initializeDB } from '@src/config/mongodb.config';
import { configurePassport } from '@config/passport.config.ts';
import { envConfig } from '@config/env.config.ts';
import { bootProcess } from '@utils/boot.ts';
import { startServer } from './config/express.config';

envConfig.initialize();

configurePassport();

if (getNodeEnv() !== 'test') {
  await initializeDB();

  await bootProcess.boot();

  await startServer();
}

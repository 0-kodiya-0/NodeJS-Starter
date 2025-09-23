import { User } from '@src/models/user.model';
import { logger } from '@utils/logger.ts';
import { getNodeEnv } from '@config/env.config.ts';

/**
 * Startup script to create default admin user
 * This runs during the boot process to ensure there's always an admin user available
 */
export default async function createDefaultAdmin(): Promise<void> {
  const scriptName = '01_add_admin';

  try {
    logger.info(`[${scriptName}] Creating default admin user...`);

    const existingAdmin = await User.findOne({ role: 'admin' });

    if (existingAdmin) {
      logger.info(
        `[${scriptName}] Admin user already exists: ${existingAdmin.email}`
      );
      return;
    }

    const adminData = {
      name: 'System Administrator',
      email: 'admin@example.com',
      password: 'admin123456',
      role: 'admin' as const,
      isVerified: true,
    };

    const adminUser = new User(adminData);
    await adminUser.save();

    logger.info(`[${scriptName}] Default admin user created successfully`);
    logger.info(`[${scriptName}] Email: ${adminUser.email}`);

    if (getNodeEnv() === 'development') {
      logger.info(
        `[${scriptName}] Password: admin123456 (change in production!)`
      );
      logger.warn(
        `[${scriptName}] Remember to change the admin password in production!`
      );
    }

    logger.info(`[${scriptName}] Admin ID: ${adminUser._id}`);
    logger.info(`[${scriptName}] Created at: ${adminUser.createdAt}`);
  } catch (error) {
    logger.error(`[${scriptName}] Failed to create default admin user:`, error);

    // Check if it's a duplicate key error (email already exists)
    // Note: This will probably not be reached. In case it happens, we need to handle it, because that means their admin account already exists, which is fine.
    if (
      error &&
      typeof error === 'object' &&
      'code' in error &&
      error.code === 11000
    ) {
      logger.warn(`[${scriptName}] Admin user with this email already exists`);
      return; // Don't throw error for duplicate, just continue
    }

    // Re-throw other errors
    throw error;
  }
}

export const run = createDefaultAdmin;

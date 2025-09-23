import fs from 'fs/promises';
import path from 'path';
import { logger } from '@utils/logger.ts';
import { pathToFileURL } from 'url';

export interface StartupScript {
  name: string;
  path: string;
  order: number;
  execute: () => Promise<void>;
}

class BootProcess {
  private static instance: BootProcess;
  private startupScripts: StartupScript[] = [];
  private isBooted = false;
  private startupDir;

  private constructor(startupDir?: string) {
    if (startupDir) {
      this.startupDir = startupDir;
    } else {
      this.startupDir = path.join(process.cwd(), 'src', 'boot');
    }
  }

  static getInstance(): BootProcess {
    if (!BootProcess.instance) {
      BootProcess.instance = new BootProcess();
    }
    return BootProcess.instance;
  }

  private async discoverStartupScripts(): Promise<void> {
    try {
      try {
        await fs.access(this.startupDir);
      } catch {
        logger.warn(`Startup directory not found: ${this.startupDir}`);
        return;
      }

      const files = await fs.readdir(this.startupDir);

      // Filter for .ts and .js files that start with a number
      const scriptFiles = files.filter(file => {
        const ext = path.extname(file);
        return (ext === '.ts' || ext === '.js') && /^\d+_/.test(file);
      });

      if (scriptFiles.length === 0) {
        logger.info('No startup scripts found');
        return;
      }

      // Sort files by their numeric prefix
      scriptFiles.sort((a, b) => {
        const orderA = parseInt(a.split('_')[0]);
        const orderB = parseInt(b.split('_')[0]);
        return orderA - orderB;
      });

      logger.info(`Found ${scriptFiles.length} startup script(s)`);

      // Load each script
      for (const file of scriptFiles) {
        try {
          const scriptPath = path.join(this.startupDir, file);
          const order = parseInt(file.split('_')[0]);

          const module = await import(pathToFileURL(scriptPath).href);

          // Check if module has a default export or run function
          const executeFunction = module.default || module.run;

          if (typeof executeFunction !== 'function') {
            logger.warn(
              `Startup script ${file} does not export a function. Skipping.`
            );
            continue;
          }

          this.startupScripts.push({
            name: file,
            path: scriptPath,
            order,
            execute: executeFunction,
          });

          logger.info(`Loaded startup script: ${file} (order: ${order})`);
        } catch (error) {
          logger.error(`Failed to load startup script ${file}:`, error);
        }
      }
    } catch (error) {
      logger.error('Error discovering startup scripts:', error);
    }
  }

  private async executeStartupScripts(): Promise<void> {
    if (this.startupScripts.length === 0) {
      logger.info('No startup scripts to execute');
      return;
    }

    logger.info(`Executing ${this.startupScripts.length} startup script(s)...`);

    for (const script of this.startupScripts) {
      try {
        logger.info(`Executing startup script: ${script.name}`);
        const startTime = Date.now();

        await script.execute();

        const duration = Date.now() - startTime;
        logger.info(`Startup script ${script.name} completed in ${duration}ms`);
      } catch (error) {
        logger.error(`Startup script ${script.name} failed:`, error);
      }
    }

    logger.info('All startup scripts executed');
  }

  async boot(): Promise<void> {
    if (this.isBooted) {
      logger.warn('Boot process already completed. Skipping.');
      return;
    }

    logger.info('Starting boot process...');
    const bootStartTime = Date.now();

    try {
      await this.discoverStartupScripts();

      await this.executeStartupScripts();

      this.isBooted = true;
      const bootDuration = Date.now() - bootStartTime;
      logger.info(`Boot process completed in ${bootDuration}ms`);
    } catch (error) {
      logger.error('Boot process failed:', error);
      throw error;
    }
  }

  isBootCompleted(): boolean {
    return this.isBooted;
  }

  getStartupScriptsInfo(): Array<{ name: string; order: number }> {
    return this.startupScripts.map(script => ({
      name: script.name,
      order: script.order,
    }));
  }

  reset(): void {
    this.isBooted = false;
    this.startupScripts = [];
  }
}

export const bootProcess = BootProcess.getInstance();

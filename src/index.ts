import { buildApp } from './app';
import { connectDb } from './config/db';
import { env } from './config/env';
import { logger } from './utils/logger';
import { ensureSingleUser } from './services/authService';
import { startMonthlyResetJob } from './jobs/monthlyResetJob';

const main = async (): Promise<void> => {
  await connectDb();
  await ensureSingleUser();
  startMonthlyResetJob();

  const app = buildApp();
  app.listen(env.port, () => {
    logger.info({ port: env.port, env: env.nodeEnv }, 'finflow-server listening');
  });
};

main().catch((err) => {
  logger.error({ err }, 'fatal startup error');
  process.exit(1);
});

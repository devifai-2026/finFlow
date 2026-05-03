import cron from 'node-cron';
import { runMonthlyReset } from '../services/snapshotService';
import { logger } from '../utils/logger';

export const startMonthlyResetJob = (): void => {
  cron.schedule(
    '5 0 1 * *',
    async () => {
      try {
        await runMonthlyReset();
      } catch (err) {
        logger.error({ err }, 'monthly reset job failed');
      }
    },
    { timezone: 'Asia/Kolkata' }
  );
  logger.info('monthly reset cron scheduled (1st of month, 00:05 IST)');
};

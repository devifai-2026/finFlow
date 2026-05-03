import mongoose from 'mongoose';
import { env } from './env';
import { logger } from '../utils/logger';

export const connectDb = async (): Promise<void> => {
  mongoose.set('strictQuery', true);
  await mongoose.connect(env.mongoUri, { autoIndex: true });
  logger.info({ uri: maskUri(env.mongoUri) }, 'mongo connected');
};

const maskUri = (uri: string): string => uri.replace(/\/\/([^:]+):([^@]+)@/, '//$1:***@');

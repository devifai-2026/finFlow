import dotenv from 'dotenv';

dotenv.config();

const required = (key: string, fallback?: string): string => {
  const value = process.env[key] ?? fallback;
  if (!value) {
    throw new Error(`Missing required env var: ${key}`);
  }
  return value;
};

export const env = {
  nodeEnv: process.env.NODE_ENV ?? 'development',
  port: Number(process.env.PORT ?? 4000),
  mongoUri: required('MONGODB_URI', 'mongodb://127.0.0.1:27017/finflow'),
  jwtSecret: required('JWT_SECRET', 'dev-secret-change-me'),
  jwtExpiresIn: process.env.JWT_EXPIRES_IN ?? '30d',
  singleUserEmail: process.env.SINGLE_USER_EMAIL ?? 'owner@example.com',
  singleUserName: process.env.SINGLE_USER_NAME ?? 'Owner',
  singleUserPassword: process.env.SINGLE_USER_PASSWORD ?? 'changeme',
};

export const isProd = env.nodeEnv === 'production';

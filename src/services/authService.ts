import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { env } from '../config/env';
import { User } from '../models/User';
import { AppError } from '../utils/AppError';
import { logger } from '../utils/logger';

export const ensureSingleUser = async (): Promise<void> => {
  const existing = await User.findOne({ email: env.singleUserEmail.toLowerCase() });
  if (existing) return;
  const passwordHash = await bcrypt.hash(env.singleUserPassword, 10);
  await User.create({
    email: env.singleUserEmail.toLowerCase(),
    name: env.singleUserName,
    passwordHash,
    monthlyIncomeDefault: 0,
  });
  logger.info({ email: env.singleUserEmail }, 'bootstrapped single user');
};

export const login = async (email: string, password: string) => {
  const user = await User.findOne({ email: email.toLowerCase().trim() });
  if (!user) throw AppError.unauthorized('Invalid credentials');
  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) throw AppError.unauthorized('Invalid credentials');
  const token = jwt.sign({ sub: String(user._id) }, env.jwtSecret, {
    expiresIn: env.jwtExpiresIn,
  } as jwt.SignOptions);
  return {
    token,
    user: {
      id: String(user._id),
      email: user.email,
      name: user.name,
      monthlyIncomeDefault: user.monthlyIncomeDefault,
    },
  };
};

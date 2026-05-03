import { Request, Response } from 'express';
import { asyncHandler } from '../utils/asyncHandler';
import { User } from '../models/User';
import { AppError } from '../utils/AppError';

export const getSettings = asyncHandler(async (_req, res: Response) => {
  const user = await User.findOne().lean();
  if (!user) throw AppError.notFound('User not initialized');
  res.json({
    email: user.email,
    name: user.name,
    monthlyIncomeDefault: user.monthlyIncomeDefault,
  });
});

export const updateSettings = asyncHandler(async (req: Request, res: Response) => {
  const updated = await User.findOneAndUpdate({}, { $set: req.body }, { new: true });
  if (!updated) throw AppError.notFound('User not initialized');
  res.json({
    email: updated.email,
    name: updated.name,
    monthlyIncomeDefault: updated.monthlyIncomeDefault,
  });
});

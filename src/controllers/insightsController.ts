import { Request, Response } from 'express';
import { asyncHandler } from '../utils/asyncHandler';
import { computeDashboard, buildTwelveMonthPlan, freelanceTarget } from '../services/engineService';
import { listSnapshots, captureSnapshot } from '../services/snapshotService';
import { totalActivePlanned } from '../services/plannedExpenseService';
import { User } from '../models/User';

export const dashboard = asyncHandler(async (_req, res: Response) => {
  res.json(await computeDashboard());
});

export const plan = asyncHandler(async (req: Request, res: Response) => {
  const user = await User.findOne();
  const expected = Number(req.query.expectedIncome ?? user?.monthlyIncomeDefault ?? 0);
  const planned = await totalActivePlanned();
  res.json(await buildTwelveMonthPlan(expected, planned));
});

export const freelance = asyncHandler(async (req: Request, res: Response) => {
  const user = await User.findOne();
  const expected = Number(req.query.expectedIncome ?? user?.monthlyIncomeDefault ?? 0);
  const planned = await totalActivePlanned();
  res.json(await freelanceTarget(expected, planned));
});

export const snapshots = asyncHandler(async (_req, res: Response) => {
  res.json(await listSnapshots());
});

export const captureNow = asyncHandler(async (_req, res: Response) => {
  res.json(await captureSnapshot());
});

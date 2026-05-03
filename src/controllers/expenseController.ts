import { Request, Response } from 'express';
import { asyncHandler } from '../utils/asyncHandler';
import * as expenseService from '../services/expenseService';

export const list = asyncHandler(async (req: Request, res: Response) => {
  const from = req.query.from ? new Date(String(req.query.from)) : undefined;
  const to = req.query.to ? new Date(String(req.query.to)) : undefined;
  res.json(await expenseService.listExpenses({ from, to }));
});

export const create = asyncHandler(async (req: Request, res: Response) => {
  const force = req.query.force === 'true';
  const entry = await expenseService.createExpense(req.body, { force });
  res.status(201).json(entry);
});

export const remove = asyncHandler(async (req: Request, res: Response) => {
  await expenseService.deleteExpense(req.params.id);
  res.status(204).end();
});

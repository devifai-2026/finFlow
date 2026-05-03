import { Request, Response } from 'express';
import { asyncHandler } from '../utils/asyncHandler';
import * as incomeService from '../services/incomeService';

export const list = asyncHandler(async (req: Request, res: Response) => {
  const from = req.query.from ? new Date(String(req.query.from)) : undefined;
  const to = req.query.to ? new Date(String(req.query.to)) : undefined;
  res.json(await incomeService.listIncome({ from, to }));
});

export const create = asyncHandler(async (req: Request, res: Response) => {
  const entry = await incomeService.createIncome(req.body);
  res.status(201).json(entry);
});

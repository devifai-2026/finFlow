import { Request, Response } from 'express';
import { asyncHandler } from '../utils/asyncHandler';
import * as loanService from '../services/loanService';

export const list = asyncHandler(async (req: Request, res: Response) => {
  const closed = req.query.closed === 'true' ? true : req.query.closed === 'false' ? false : undefined;
  res.json(await loanService.listLoans({ closed }));
});

export const create = asyncHandler(async (req: Request, res: Response) => {
  const loan = await loanService.createLoan(req.body);
  res.status(201).json(loan);
});

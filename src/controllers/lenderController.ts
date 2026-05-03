import { Request, Response } from 'express';
import { asyncHandler } from '../utils/asyncHandler';
import * as lenderService from '../services/lenderService';

export const list = asyncHandler(async (_req, res: Response) => {
  res.json(await lenderService.listLenders());
});

export const create = asyncHandler(async (req: Request, res: Response) => {
  const lender = await lenderService.createLender(req.body);
  res.status(201).json(lender);
});

export const remove = asyncHandler(async (req: Request, res: Response) => {
  await lenderService.deleteLender(req.params.id);
  res.status(204).end();
});

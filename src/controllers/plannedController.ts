import { Request, Response } from 'express';
import { asyncHandler } from '../utils/asyncHandler';
import * as plannedService from '../services/plannedExpenseService';

export const list = asyncHandler(async (_req, res: Response) => {
  res.json(await plannedService.listPlanned());
});

export const create = asyncHandler(async (req: Request, res: Response) => {
  res.status(201).json(await plannedService.createPlanned(req.body));
});

export const update = asyncHandler(async (req: Request, res: Response) => {
  res.json(await plannedService.updatePlanned(req.params.id, req.body));
});

export const remove = asyncHandler(async (req: Request, res: Response) => {
  await plannedService.deletePlanned(req.params.id);
  res.status(204).end();
});

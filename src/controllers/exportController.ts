import { Request, Response } from 'express';
import { asyncHandler } from '../utils/asyncHandler';
import { buildLedgerCsv } from '../services/exportService';

export const downloadCsv = asyncHandler(async (_req: Request, res: Response) => {
  const csv = await buildLedgerCsv();
  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', 'attachment; filename="finflow-ledger.csv"');
  res.send(csv);
});

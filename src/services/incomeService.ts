import { IncomeEntry } from '../models/IncomeEntry';
import { startOfMonthUtc, endOfMonthUtc } from '../utils/dates';

export const listIncome = async (range?: { from?: Date; to?: Date }) => {
  const q: Record<string, unknown> = {};
  if (range?.from || range?.to) {
    q.date = {
      ...(range.from ? { $gte: range.from } : {}),
      ...(range.to ? { $lte: range.to } : {}),
    };
  }
  return IncomeEntry.find(q).sort({ date: -1 }).lean();
};

export const createIncome = async (input: {
  amount: number;
  type: 'SALARY' | 'FREELANCE' | 'BORROWED' | 'OTHER';
  date: Date;
  notes?: string;
  linkedLoanId?: string;
}) => IncomeEntry.create(input);

export const totalIncomeThisMonth = async (now = new Date()): Promise<number> => {
  const [agg] = await IncomeEntry.aggregate([
    { $match: { date: { $gte: startOfMonthUtc(now), $lte: endOfMonthUtc(now) } } },
    { $group: { _id: null, total: { $sum: '$amount' } } },
  ]);
  return agg?.total ?? 0;
};

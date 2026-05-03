import { ExpenseEntry } from '../models/ExpenseEntry';
import { startOfMonthUtc, endOfMonthUtc } from '../utils/dates';
import { AppError } from '../utils/AppError';
import { applyRepaymentToLoan } from './loanService';
import { recomputeLenderTotals } from './lenderService';

const DUPLICATE_WINDOW_MS = 30 * 1000;

export const listExpenses = async (range?: { from?: Date; to?: Date }) => {
  const q: Record<string, unknown> = {};
  if (range?.from || range?.to) {
    q.date = {
      ...(range.from ? { $gte: range.from } : {}),
      ...(range.to ? { $lte: range.to } : {}),
    };
  }
  return ExpenseEntry.find(q).sort({ date: -1 }).lean();
};

export const totalExpenseThisMonth = async (now = new Date()): Promise<number> => {
  const [agg] = await ExpenseEntry.aggregate([
    { $match: { date: { $gte: startOfMonthUtc(now), $lte: endOfMonthUtc(now) } } },
    { $group: { _id: null, total: { $sum: '$amount' } } },
  ]);
  return agg?.total ?? 0;
};

export const totalInterestPaidThisMonth = async (now = new Date()): Promise<number> => {
  const [agg] = await ExpenseEntry.aggregate([
    {
      $match: {
        isRepayment: true,
        date: { $gte: startOfMonthUtc(now), $lte: endOfMonthUtc(now) },
      },
    },
    { $group: { _id: null, total: { $sum: '$interestPaid' } } },
  ]);
  return agg?.total ?? 0;
};

interface CreateExpenseInput {
  amount: number;
  category: string;
  note?: string;
  date: Date;
  isRepayment?: boolean;
  lenderId?: string;
  loanId?: string;
  interestPaid?: number;
  principalPaid?: number;
}

export const createExpense = async (input: CreateExpenseInput, opts: { force?: boolean } = {}) => {
  if (!opts.force) {
    const since = new Date(Date.now() - DUPLICATE_WINDOW_MS);
    const dup = await ExpenseEntry.findOne({
      amount: input.amount,
      note: input.note ?? '',
      createdAt: { $gte: since },
    });
    if (dup) throw AppError.conflict('Possible duplicate within 30 seconds. Confirm to override.');
  }
  const expense = await ExpenseEntry.create(input);
  if (input.isRepayment && input.loanId) {
    await applyRepaymentToLoan(input.loanId, input.principalPaid ?? 0);
  }
  if (input.lenderId) await recomputeLenderTotals(input.lenderId);
  return expense;
};

export const deleteExpense = async (id: string): Promise<void> => {
  const exp = await ExpenseEntry.findById(id);
  if (!exp) throw AppError.notFound('Expense not found');
  await exp.deleteOne();
  if (exp.lenderId) await recomputeLenderTotals(String(exp.lenderId));
};

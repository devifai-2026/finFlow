import { MonthlySnapshot } from '../models/MonthlySnapshot';
import { Loan } from '../models/Loan';
import { computeDashboard } from './engineService';
import { addMonths, monthKey, startOfMonthUtc, endOfMonthUtc } from '../utils/dates';
import { ExpenseEntry } from '../models/ExpenseEntry';
import { logger } from '../utils/logger';

export const listSnapshots = () => MonthlySnapshot.find().sort({ month: -1 }).lean();

export const captureSnapshot = async (now = new Date()) => {
  const dash = await computeDashboard(now);
  const month = monthKey(now);
  const [principalAgg] = await ExpenseEntry.aggregate([
    {
      $match: {
        isRepayment: true,
        date: { $gte: startOfMonthUtc(now), $lte: endOfMonthUtc(now) },
      },
    },
    { $group: { _id: null, total: { $sum: '$principalPaid' } } },
  ]);

  return MonthlySnapshot.findOneAndUpdate(
    { month },
    {
      $set: {
        totalIncome: dash.totalIncome,
        totalExpense: dash.totalExpense,
        totalInterestPaid: dash.totalInterestPaid,
        totalPrincipalPaid: principalAgg?.total ?? 0,
        emiObligation: dash.emiObligation,
        plannedExpenseTotal: dash.plannedTotal,
        realBalance: dash.realBalance,
        overdueCarried: dash.overdue,
      },
    },
    { upsert: true, new: true }
  );
};

export const runMonthlyReset = async (now = new Date()): Promise<void> => {
  const previousMonth = addMonths(now, -1);
  await captureSnapshot(previousMonth);

  const openLoans = await Loan.find({ isClosed: false });
  for (const loan of openLoans) {
    if (loan.type === 'EMI' || loan.type === 'INTEREST_ONLY') {
      const expectedEmi = loan.emiAmount ?? 0;
      const [paidAgg] = await ExpenseEntry.aggregate([
        {
          $match: {
            isRepayment: true,
            loanId: loan._id,
            date: { $gte: startOfMonthUtc(previousMonth), $lte: endOfMonthUtc(previousMonth) },
          },
        },
        { $group: { _id: null, total: { $sum: '$amount' } } },
      ]);
      const paid = paidAgg?.total ?? 0;
      const shortfall = Math.max(0, expectedEmi - paid);
      if (shortfall > 0) {
        loan.overdueAmount = (loan.overdueAmount ?? 0) + shortfall;
        await loan.save();
      }
    }
  }
  logger.info({ month: monthKey(now) }, 'monthly reset complete');
};

import { Lender } from '../models/Lender';
import { Loan } from '../models/Loan';
import { ExpenseEntry } from '../models/ExpenseEntry';
import { AppError } from '../utils/AppError';

export const listLenders = async () => Lender.find().sort({ createdAt: -1 }).lean();

export const createLender = async (input: { name: string; notes?: string }) => {
  const exists = await Lender.findOne({ name: input.name });
  if (exists) throw AppError.conflict('Lender with that name already exists');
  return Lender.create({ ...input, totalBorrowed: 0, totalRepaid: 0, outstanding: 0 });
};

export const recomputeLenderTotals = async (lenderId: string): Promise<void> => {
  const [borrowedAgg, repaidAgg, outstandingAgg] = await Promise.all([
    Loan.aggregate([
      { $match: { lenderId: { $eq: toId(lenderId) } } },
      { $group: { _id: null, total: { $sum: '$totalPrincipal' } } },
    ]),
    ExpenseEntry.aggregate([
      { $match: { lenderId: toId(lenderId), isRepayment: true } },
      { $group: { _id: null, total: { $sum: '$amount' } } },
    ]),
    Loan.aggregate([
      { $match: { lenderId: toId(lenderId), isClosed: false } },
      { $group: { _id: null, total: { $sum: '$remainingPrincipal' } } },
    ]),
  ]);
  await Lender.updateOne(
    { _id: lenderId },
    {
      $set: {
        totalBorrowed: borrowedAgg[0]?.total ?? 0,
        totalRepaid: repaidAgg[0]?.total ?? 0,
        outstanding: outstandingAgg[0]?.total ?? 0,
      },
    }
  );
};

const toId = (id: string) => {
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  const { Types } = require('mongoose');
  return new Types.ObjectId(id);
};

export const deleteLender = async (id: string) => {
  const hasOpen = await Loan.exists({ lenderId: id, isClosed: false });
  if (hasOpen) throw AppError.conflict('Cannot delete lender with open loans');
  await Lender.deleteOne({ _id: id });
};

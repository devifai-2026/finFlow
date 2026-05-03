import { Loan, LoanType } from '../models/Loan';
import { Lender } from '../models/Lender';
import { recomputeLenderTotals } from './lenderService';
import { AppError } from '../utils/AppError';

interface CreateLoanInput {
  lenderId: string;
  label: string;
  type: LoanType;
  totalPrincipal: number;
  roi: number;
  emiAmount?: number;
  dueDate?: Date;
  minimumDue?: number;
}

export const listLoans = async (filter: { closed?: boolean } = {}) => {
  const q: Record<string, unknown> = {};
  if (typeof filter.closed === 'boolean') q.isClosed = filter.closed;
  return Loan.find(q).sort({ isClosed: 1, dueDate: 1 }).lean();
};

export const createLoan = async (input: CreateLoanInput) => {
  const lender = await Lender.findById(input.lenderId);
  if (!lender) throw AppError.notFound('Lender not found');
  const loan = await Loan.create({
    ...input,
    remainingPrincipal: input.totalPrincipal,
    overdueAmount: 0,
    isClosed: false,
  });
  await recomputeLenderTotals(input.lenderId);
  return loan;
};

export const closeLoanIfPaid = async (loanId: string): Promise<void> => {
  const loan = await Loan.findById(loanId);
  if (!loan || loan.isClosed) return;
  if (loan.remainingPrincipal <= 0.0001) {
    loan.remainingPrincipal = 0;
    loan.isClosed = true;
    loan.closedAt = new Date();
    await loan.save();
  }
};

export const applyRepaymentToLoan = async (
  loanId: string,
  principalPaid: number
): Promise<void> => {
  const loan = await Loan.findById(loanId);
  if (!loan) throw AppError.notFound('Loan not found');
  if (loan.isClosed) throw AppError.conflict('Loan is already closed');
  loan.remainingPrincipal = Math.max(0, loan.remainingPrincipal - principalPaid);
  await loan.save();
  await closeLoanIfPaid(loanId);
};

import { IncomeEntry } from '../models/IncomeEntry';
import { ExpenseEntry } from '../models/ExpenseEntry';

const csvEscape = (v: unknown): string => {
  const s = v == null ? '' : String(v);
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

export const buildLedgerCsv = async (): Promise<string> => {
  const [incomes, expenses] = await Promise.all([
    IncomeEntry.find().sort({ date: 1 }).lean(),
    ExpenseEntry.find().sort({ date: 1 }).lean(),
  ]);
  const rows: string[] = [
    ['kind', 'date', 'amount', 'type/category', 'note', 'isRepayment', 'interestPaid', 'principalPaid', 'lenderId', 'loanId'].join(','),
  ];
  for (const i of incomes) {
    rows.push([
      'INCOME',
      new Date(i.date).toISOString(),
      i.amount,
      i.type,
      csvEscape(i.notes),
      '',
      '',
      '',
      '',
      i.linkedLoanId ?? '',
    ].join(','));
  }
  for (const e of expenses) {
    rows.push([
      'EXPENSE',
      new Date(e.date).toISOString(),
      e.amount,
      e.category,
      csvEscape(e.note),
      e.isRepayment ? 'true' : 'false',
      e.interestPaid ?? 0,
      e.principalPaid ?? 0,
      e.lenderId ?? '',
      e.loanId ?? '',
    ].join(','));
  }
  return rows.join('\n');
};

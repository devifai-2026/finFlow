import { Loan } from '../models/Loan';
import { totalIncomeThisMonth } from './incomeService';
import { totalExpenseThisMonth, totalInterestPaidThisMonth } from './expenseService';
import { totalActivePlanned } from './plannedExpenseService';
import { addMonths, monthKey } from '../utils/dates';

export interface DashboardSummary {
  totalIncome: number;
  totalExpense: number;
  totalInterestPaid: number;
  emiObligation: number;
  overdue: number;
  plannedTotal: number;
  paydayPending: number;
  realBalance: number;
  nextAction: string;
  topRiskLoanId: string | null;
}

const PRIORITY: Record<string, number> = { PAYDAY: 1, REVOLVING: 2, INTEREST_ONLY: 3, EMI: 4 };

export const computeDashboard = async (now = new Date()): Promise<DashboardSummary> => {
  const [income, expense, interestPaid, planned, openLoans] = await Promise.all([
    totalIncomeThisMonth(now),
    totalExpenseThisMonth(now),
    totalInterestPaidThisMonth(now),
    totalActivePlanned(),
    Loan.find({ isClosed: false }).lean(),
  ]);

  const emiObligation = openLoans
    .filter((l) => l.type === 'EMI' || l.type === 'INTEREST_ONLY')
    .reduce((s, l) => s + (l.emiAmount ?? 0), 0);
  const overdue = openLoans.reduce((s, l) => s + (l.overdueAmount ?? 0), 0);
  const paydayPending = openLoans
    .filter((l) => l.type === 'PAYDAY')
    .reduce((s, l) => s + l.remainingPrincipal, 0);

  const realBalance = income - expense - emiObligation - overdue - planned - paydayPending;

  const ranked = [...openLoans].sort((a, b) => {
    const pa = PRIORITY[a.type] ?? 99;
    const pb = PRIORITY[b.type] ?? 99;
    if (pa !== pb) return pa - pb;
    const da = a.dueDate ? new Date(a.dueDate).getTime() : Infinity;
    const db = b.dueDate ? new Date(b.dueDate).getTime() : Infinity;
    return da - db;
  });

  const top = ranked[0];
  const nextAction = top
    ? top.type === 'PAYDAY'
      ? `Close ${top.label} (₹${top.remainingPrincipal.toFixed(0)}) — payday loan, highest priority`
      : top.type === 'REVOLVING'
        ? `Pay credit card "${top.label}" — min due ₹${(top.minimumDue ?? 0).toFixed(0)}`
        : `Service ${top.label} — EMI ₹${(top.emiAmount ?? 0).toFixed(0)}`
    : 'No active obligations. Build savings.';

  return {
    totalIncome: income,
    totalExpense: expense,
    totalInterestPaid: interestPaid,
    emiObligation,
    overdue,
    plannedTotal: planned,
    paydayPending,
    realBalance,
    nextAction,
    topRiskLoanId: top ? String(top._id) : null,
  };
};

export interface MonthPlan {
  month: string;
  expectedIncome: number;
  obligations: number;
  surplus: number;
  allocations: { loanId: string; label: string; type: string; allocate: number }[];
  remainingDebtAfter: number;
}

export const buildTwelveMonthPlan = async (
  expectedMonthlyIncome: number,
  monthlyPlanned: number,
  now = new Date()
): Promise<{ months: MonthPlan[]; estimatedDebtFreeMonth: string | null }> => {
  const loans = await Loan.find({ isClosed: false }).lean();
  type Bucket = { id: string; label: string; type: string; remaining: number; emi: number };
  const buckets: Bucket[] = loans.map((l) => ({
    id: String(l._id),
    label: l.label,
    type: l.type,
    remaining: l.remainingPrincipal,
    emi: l.emiAmount ?? 0,
  }));

  const months: MonthPlan[] = [];
  let debtFree: string | null = null;

  for (let i = 0; i < 12; i++) {
    const m = monthKey(addMonths(now, i));
    const obligations = buckets.reduce((s, b) => s + b.emi, 0) + monthlyPlanned;
    let surplus = expectedMonthlyIncome - obligations;
    const allocations: MonthPlan['allocations'] = [];

    const order = [...buckets].sort((a, b) => (PRIORITY[a.type] ?? 99) - (PRIORITY[b.type] ?? 99));
    for (const b of order) {
      if (b.remaining <= 0) continue;
      const pay = Math.min(Math.max(surplus, 0), b.remaining);
      if (pay > 0) {
        b.remaining -= pay;
        surplus -= pay;
        allocations.push({ loanId: b.id, label: b.label, type: b.type, allocate: pay });
      }
    }

    const remainingDebtAfter = buckets.reduce((s, b) => s + b.remaining, 0);
    if (!debtFree && remainingDebtAfter <= 0) debtFree = m;
    months.push({ month: m, expectedIncome: expectedMonthlyIncome, obligations, surplus: Math.max(surplus, 0), allocations, remainingDebtAfter });
  }

  return { months, estimatedDebtFreeMonth: debtFree };
};

export const freelanceTarget = async (
  expectedIncome: number,
  monthlyPlanned: number,
  now = new Date()
): Promise<{ required: number; available: number; target: number }> => {
  const dash = await computeDashboard(now);
  const required = dash.emiObligation + dash.overdue + monthlyPlanned + dash.paydayPending;
  const available = expectedIncome;
  return { required, available, target: Math.max(0, required - available) };
};

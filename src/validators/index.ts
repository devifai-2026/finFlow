import { z } from 'zod';

const objectId = z.string().regex(/^[a-f\d]{24}$/i, 'Invalid id');
const positive = z.number().nonnegative();

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export const lenderCreateSchema = z.object({
  name: z.string().min(1).max(80),
  notes: z.string().max(500).optional().default(''),
});

export const loanCreateSchema = z.object({
  lenderId: objectId,
  label: z.string().min(1).max(80),
  type: z.enum(['PAYDAY', 'EMI', 'INTEREST_ONLY', 'REVOLVING']),
  totalPrincipal: positive,
  roi: positive.default(0),
  emiAmount: positive.optional().default(0),
  dueDate: z.coerce.date().optional(),
  minimumDue: positive.optional().default(0),
});

export const incomeCreateSchema = z.object({
  amount: positive,
  type: z.enum(['SALARY', 'FREELANCE', 'BORROWED', 'OTHER']),
  date: z.coerce.date(),
  notes: z.string().max(300).optional().default(''),
  linkedLoanId: objectId.optional(),
});

export const expenseCreateSchema = z
  .object({
    amount: positive,
    category: z.enum([
      'FOOD',
      'CIGARETTE',
      'TRANSPORT',
      'BILLS',
      'RENT',
      'SUBSCRIPTION',
      'REPAYMENT',
      'MISC',
    ]),
    note: z.string().max(300).optional().default(''),
    date: z.coerce.date(),
    isRepayment: z.boolean().optional().default(false),
    lenderId: objectId.optional(),
    loanId: objectId.optional(),
    interestPaid: positive.optional().default(0),
    principalPaid: positive.optional().default(0),
  })
  .refine(
    (v) =>
      !v.isRepayment ||
      Math.abs((v.interestPaid ?? 0) + (v.principalPaid ?? 0) - v.amount) < 0.01,
    { message: 'interestPaid + principalPaid must equal amount' }
  )
  .refine((v) => !v.isRepayment || !!v.lenderId, {
    message: 'lenderId required when isRepayment=true',
  });

export const plannedCreateSchema = z.object({
  label: z.string().min(1).max(80),
  kind: z.enum(['RENT', 'BILL', 'SUBSCRIPTION']),
  amount: positive,
  dayOfMonth: z.number().int().min(1).max(31).optional().default(1),
  isActive: z.boolean().optional().default(true),
});

export const settingsSchema = z.object({
  name: z.string().min(1).optional(),
  monthlyIncomeDefault: positive.optional(),
});

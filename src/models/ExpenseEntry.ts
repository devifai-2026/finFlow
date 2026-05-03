import { Schema, model, InferSchemaType, Types } from 'mongoose';

export const EXPENSE_CATEGORIES = [
  'FOOD',
  'CIGARETTE',
  'TRANSPORT',
  'BILLS',
  'RENT',
  'SUBSCRIPTION',
  'REPAYMENT',
  'MISC',
] as const;
export type ExpenseCategory = (typeof EXPENSE_CATEGORIES)[number];

const expenseSchema = new Schema(
  {
    amount: { type: Number, required: true, min: 0 },
    category: { type: String, enum: EXPENSE_CATEGORIES, required: true },
    note: { type: String, default: '' },
    date: { type: Date, required: true, index: true },

    isRepayment: { type: Boolean, default: false },
    lenderId: { type: Schema.Types.ObjectId, ref: 'Lender' },
    loanId: { type: Schema.Types.ObjectId, ref: 'Loan' },
    interestPaid: { type: Number, min: 0, default: 0 },
    principalPaid: { type: Number, min: 0, default: 0 },
  },
  { timestamps: true }
);

expenseSchema.pre('validate', function (next) {
  if (this.isRepayment) {
    if (!this.lenderId) return next(new Error('lenderId required when isRepayment=true'));
    const sum = (this.interestPaid ?? 0) + (this.principalPaid ?? 0);
    if (Math.abs(sum - this.amount) > 0.01) {
      return next(new Error('interestPaid + principalPaid must equal amount'));
    }
  }
  next();
});

expenseSchema.index({ date: -1, category: 1 });
expenseSchema.index({ amount: 1, date: 1, note: 1 });

export type ExpenseEntryDoc = InferSchemaType<typeof expenseSchema> & { _id: Types.ObjectId };
export const ExpenseEntry = model('ExpenseEntry', expenseSchema);

import { Schema, model, InferSchemaType, Types } from 'mongoose';

export const INCOME_TYPES = ['SALARY', 'FREELANCE', 'BORROWED', 'OTHER'] as const;
export type IncomeType = (typeof INCOME_TYPES)[number];

const incomeSchema = new Schema(
  {
    amount: { type: Number, required: true, min: 0 },
    type: { type: String, enum: INCOME_TYPES, required: true },
    date: { type: Date, required: true, index: true },
    notes: { type: String, default: '' },
    linkedLoanId: { type: Schema.Types.ObjectId, ref: 'Loan' },
  },
  { timestamps: true }
);

incomeSchema.index({ date: -1 });

export type IncomeEntryDoc = InferSchemaType<typeof incomeSchema> & { _id: Types.ObjectId };
export const IncomeEntry = model('IncomeEntry', incomeSchema);

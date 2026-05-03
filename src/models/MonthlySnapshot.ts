import { Schema, model, InferSchemaType } from 'mongoose';

const monthlySnapshotSchema = new Schema(
  {
    month: { type: String, required: true, unique: true },
    totalIncome: { type: Number, required: true, default: 0 },
    totalExpense: { type: Number, required: true, default: 0 },
    totalInterestPaid: { type: Number, required: true, default: 0 },
    totalPrincipalPaid: { type: Number, required: true, default: 0 },
    emiObligation: { type: Number, required: true, default: 0 },
    plannedExpenseTotal: { type: Number, required: true, default: 0 },
    realBalance: { type: Number, required: true, default: 0 },
    overdueCarried: { type: Number, required: true, default: 0 },
  },
  { timestamps: true }
);

export type MonthlySnapshotDoc = InferSchemaType<typeof monthlySnapshotSchema> & { _id: string };
export const MonthlySnapshot = model('MonthlySnapshot', monthlySnapshotSchema);

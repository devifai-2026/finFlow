import { Schema, model, InferSchemaType, Types } from 'mongoose';

export const PLANNED_KINDS = ['RENT', 'BILL', 'SUBSCRIPTION'] as const;
export type PlannedKind = (typeof PLANNED_KINDS)[number];

const plannedExpenseSchema = new Schema(
  {
    label: { type: String, required: true, trim: true },
    kind: { type: String, enum: PLANNED_KINDS, required: true },
    amount: { type: Number, required: true, min: 0 },
    dayOfMonth: { type: Number, min: 1, max: 31, default: 1 },
    isActive: { type: Boolean, default: true, index: true },
  },
  { timestamps: true }
);

export type PlannedExpenseDoc = InferSchemaType<typeof plannedExpenseSchema> & { _id: Types.ObjectId };
export const PlannedExpense = model('PlannedExpense', plannedExpenseSchema);

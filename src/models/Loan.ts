import { Schema, model, InferSchemaType, Types } from 'mongoose';

export const LOAN_TYPES = ['PAYDAY', 'EMI', 'INTEREST_ONLY', 'REVOLVING'] as const;
export type LoanType = (typeof LOAN_TYPES)[number];

const loanSchema = new Schema(
  {
    lenderId: { type: Schema.Types.ObjectId, ref: 'Lender', required: true, index: true },
    label: { type: String, required: true, trim: true },
    type: { type: String, enum: LOAN_TYPES, required: true },

    totalPrincipal: { type: Number, required: true, min: 0 },
    remainingPrincipal: { type: Number, required: true, min: 0 },
    roi: { type: Number, required: true, min: 0, default: 0 },

    emiAmount: { type: Number, min: 0, default: 0 },
    dueDate: { type: Date },
    minimumDue: { type: Number, min: 0, default: 0 },

    overdueAmount: { type: Number, min: 0, default: 0 },
    isClosed: { type: Boolean, default: false, index: true },
    closedAt: { type: Date },
  },
  { timestamps: true }
);

loanSchema.index({ isClosed: 1, type: 1, dueDate: 1 });

export type LoanDoc = InferSchemaType<typeof loanSchema> & { _id: Types.ObjectId };
export const Loan = model('Loan', loanSchema);

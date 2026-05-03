import { Schema, model, InferSchemaType } from 'mongoose';

const lenderSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    totalBorrowed: { type: Number, required: true, min: 0, default: 0 },
    totalRepaid: { type: Number, required: true, min: 0, default: 0 },
    outstanding: { type: Number, required: true, min: 0, default: 0 },
    notes: { type: String, default: '' },
  },
  { timestamps: true }
);

lenderSchema.index({ name: 1 }, { unique: true });

export type LenderDoc = InferSchemaType<typeof lenderSchema> & { _id: string };
export const Lender = model('Lender', lenderSchema);

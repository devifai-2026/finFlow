import { PlannedExpense } from '../models/PlannedExpense';

export const listPlanned = () => PlannedExpense.find().sort({ kind: 1, label: 1 }).lean();

export const createPlanned = (input: {
  label: string;
  kind: 'RENT' | 'BILL' | 'SUBSCRIPTION';
  amount: number;
  dayOfMonth?: number;
  isActive?: boolean;
}) => PlannedExpense.create(input);

export const updatePlanned = (id: string, patch: Partial<{ amount: number; isActive: boolean; label: string; dayOfMonth: number }>) =>
  PlannedExpense.findByIdAndUpdate(id, patch, { new: true });

export const deletePlanned = async (id: string): Promise<void> => {
  await PlannedExpense.deleteOne({ _id: id });
};

export const totalActivePlanned = async (): Promise<number> => {
  const [agg] = await PlannedExpense.aggregate([
    { $match: { isActive: true } },
    { $group: { _id: null, total: { $sum: '$amount' } } },
  ]);
  return agg?.total ?? 0;
};

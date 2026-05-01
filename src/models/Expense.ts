import mongoose, { Schema, Document } from 'mongoose';

export interface IExpense extends Document {
  amount: number;
  category: string;
  description: string;
  date: Date;
  idempotencyKey?: string;
  createdAt: Date;
}

const ExpenseSchema: Schema = new Schema({
  amount: {
    type: Number,
    required: true,
    min: [0.01, 'Amount must be positive'],
  },
  category: {
    type: String,
    required: true,
    trim: true,
  },
  description: {
    type: String,
    required: true,
    trim: true,
  },
  date: {
    type: Date,
    required: true,
  },
  idempotencyKey: {
    type: String,
    unique: true,
    sparse: true, // Allows null/undefined to not violate uniqueness
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

export default mongoose.models.Expense || mongoose.model<IExpense>('Expense', ExpenseSchema);

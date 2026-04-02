import type { Timestamp } from 'firebase/firestore';

export type SplitType = 'solo' | 'all' | 'custom';
export type GstRate = 0 | 5 | 12 | 18;

export interface ExpenseItem {
  name: string;
  price: number;
  splitType: SplitType;
  assignedTo: string[];
  gstRate: GstRate;
  gstAmount: number;
}

export interface Expense {
  id: string;
  title: string;
  description: string | null;
  totalAmount: number;
  date: Timestamp;
  paidBy: Record<string, number>;
  items: ExpenseItem[];
  splits: Record<string, number>;
  billPhotoURL: string | null;
  ocrUsed: boolean;
  createdBy: string;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

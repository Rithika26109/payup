import type { Timestamp } from 'firebase/firestore';

export type SettlementMethod = 'upi' | 'cash' | 'other';
export type SettlementStatus = 'pending' | 'confirmed';

export interface Settlement {
  id: string;
  fromUid: string;
  toUid: string;
  amount: number;
  method: SettlementMethod;
  transactionId: string | null;
  status: SettlementStatus;
  createdAt: Timestamp;
  confirmedAt: Timestamp | null;
}

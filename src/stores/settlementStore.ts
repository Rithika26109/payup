import { create } from 'zustand';
import type { Settlement } from '@/types';
import {
  createSettlement as fbCreateSettlement,
  subscribeToSettlements,
  createActivityEntry,
  updateGroupDebts,
} from '@/services/firebase/firestore';

interface SettlementState {
  settlements: Settlement[];
  isLoading: boolean;

  setSettlements: (settlements: Settlement[]) => void;
  setLoading: (loading: boolean) => void;
  reset: () => void;

  subscribeToSettlements: (groupId: string) => () => void;

  createSettlement: (
    groupId: string,
    data: {
      fromUid: string;
      fromName: string;
      toUid: string;
      toName: string;
      amount: number;
      method: 'upi' | 'cash' | 'other';
      transactionId: string | null;
    },
  ) => Promise<string | null>;
}

export const useSettlementStore = create<SettlementState>((set) => ({
  settlements: [],
  isLoading: false,

  setSettlements: (settlements) => set({ settlements }),
  setLoading: (isLoading) => set({ isLoading }),
  reset: () => set({ settlements: [], isLoading: false }),

  subscribeToSettlements: (groupId) => {
    set({ isLoading: true });
    return subscribeToSettlements(groupId, (settlements) => {
      set({ settlements: settlements as Settlement[], isLoading: false });
    });
  },

  createSettlement: async (groupId, data) => {
    try {
      const settlementId = await fbCreateSettlement(groupId, {
        fromUid: data.fromUid,
        toUid: data.toUid,
        amount: data.amount,
        method: data.method,
        transactionId: data.transactionId,
      });

      await createActivityEntry(groupId, {
        type: 'settlement',
        actorUid: data.fromUid,
        actorName: data.fromName,
        description: `settled ₹${data.amount.toFixed(2)} with ${data.toName}`,
        relatedId: settlementId,
      });

      return settlementId;
    } catch (error) {
      if (__DEV__) console.error('Failed to create settlement:', error);
      return null;
    }
  },
}));

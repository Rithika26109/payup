import { create } from 'zustand';
import type { Expense, ExpenseItem } from '@/types';
import {
  createExpense as fbCreateExpense,
  subscribeToExpenses,
  deleteExpense as fbDeleteExpense,
  updateGroupDebts,
} from '@/services/firebase/firestore';
import { splitsToRecord, calculateExpenseSplits } from '@/utils/splitCalculator';
import { grandTotal, applyGstToItems } from '@/utils/gstCalculator';
import { computeGroupDebts } from '@/utils/debtSimplifier';

export interface DraftExpense {
  title: string;
  description: string;
  paidBy: Record<string, number>;
  items: ExpenseItem[];
  billPhotoURL: string | null;
}

interface ExpenseState {
  expenses: Expense[];
  draftExpense: DraftExpense | null;
  isLoading: boolean;

  setExpenses: (expenses: Expense[]) => void;
  setDraft: (draft: DraftExpense | null) => void;
  updateDraftItems: (items: ExpenseItem[]) => void;
  setLoading: (loading: boolean) => void;
  reset: () => void;

  subscribeToExpenses: (groupId: string) => () => void;

  saveExpense: (groupId: string, creatorUid: string, memberIds: string[]) => Promise<string | null>;

  deleteExpense: (groupId: string, expenseId: string, amount: number) => Promise<void>;
}

export const useExpenseStore = create<ExpenseState>((set, get) => ({
  expenses: [],
  draftExpense: null,
  isLoading: false,

  setExpenses: (expenses) => set({ expenses }),
  setDraft: (draftExpense) => set({ draftExpense }),
  updateDraftItems: (items) => {
    const draft = get().draftExpense;
    if (draft) {
      set({ draftExpense: { ...draft, items } });
    }
  },
  setLoading: (isLoading) => set({ isLoading }),
  reset: () => set({ expenses: [], draftExpense: null, isLoading: false }),

  subscribeToExpenses: (groupId) => {
    set({ isLoading: true });
    return subscribeToExpenses(groupId, (expenses) => {
      set({ expenses, isLoading: false });
    });
  },

  saveExpense: async (groupId, creatorUid, memberIds) => {
    const draft = get().draftExpense;
    if (!draft) return null;

    const itemsWithGst = applyGstToItems(draft.items);
    const total = grandTotal(itemsWithGst);
    const splits = splitsToRecord(itemsWithGst, memberIds);

    try {
      const expenseId = await fbCreateExpense(groupId, {
        title: draft.title,
        description: draft.description || null,
        totalAmount: Math.round(total * 100) / 100,
        paidBy: draft.paidBy,
        items: itemsWithGst,
        splits,
        billPhotoURL: draft.billPhotoURL,
        ocrUsed: false,
        createdBy: creatorUid,
      });

      // Recalculate group debts
      const allExpenses = [...get().expenses];
      const allSplits = allExpenses.map((exp) => {
        return calculateExpenseSplits(exp.items, exp.paidBy, memberIds);
      });
      // Add the new expense splits
      const newSplits = calculateExpenseSplits(itemsWithGst, draft.paidBy, memberIds);
      allSplits.push(newSplits);

      const debts = computeGroupDebts(allSplits, []);
      await updateGroupDebts(groupId, debts);

      // Clear draft
      set({ draftExpense: null });
      return expenseId;
    } catch (error) {
      if (__DEV__) console.error('Failed to save expense:', error);
      return null;
    }
  },

  deleteExpense: async (groupId, expenseId, amount) => {
    await fbDeleteExpense(groupId, expenseId, amount);
  },
}));

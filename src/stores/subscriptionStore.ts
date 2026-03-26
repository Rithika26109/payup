import { create } from 'zustand';

interface SubscriptionState {
  isPremium: boolean;
  groupCount: number;
  scanCount: number;
  setIsPremium: (isPremium: boolean) => void;
  setGroupCount: (count: number) => void;
  setScanCount: (count: number) => void;
  reset: () => void;
}

export const useSubscriptionStore = create<SubscriptionState>((set) => ({
  isPremium: false,
  groupCount: 0,
  scanCount: 0,
  setIsPremium: (isPremium) => set({ isPremium }),
  setGroupCount: (groupCount) => set({ groupCount }),
  setScanCount: (scanCount) => set({ scanCount }),
  reset: () => set({ isPremium: false, groupCount: 0, scanCount: 0 }),
}));

import { create } from 'zustand';

interface SubscriptionState {
  isPremium: boolean;
  groupCount: number;
  scanCount: number;
  /** Timestamp (ms) until which ads are suppressed via rewarded ad */
  adFreeUntil: number;
  setIsPremium: (isPremium: boolean) => void;
  setGroupCount: (count: number) => void;
  setScanCount: (count: number) => void;
  /** Grant 1 hour of ad-free experience (from rewarded video) */
  grantAdFreeHour: () => void;
  /** Grant 1 bonus scan (from rewarded video) */
  grantBonusScan: () => void;
  /** Check if user is currently in a rewarded ad-free session */
  isAdFree: () => boolean;
  reset: () => void;
}

const ONE_HOUR_MS = 60 * 60 * 1000;

export const useSubscriptionStore = create<SubscriptionState>((set, get) => ({
  isPremium: false,
  groupCount: 0,
  scanCount: 0,
  adFreeUntil: 0,
  setIsPremium: (isPremium) => set({ isPremium }),
  setGroupCount: (groupCount) => set({ groupCount }),
  setScanCount: (scanCount) => set({ scanCount }),
  grantAdFreeHour: () => set({ adFreeUntil: Date.now() + ONE_HOUR_MS }),
  grantBonusScan: () => set((state) => ({ scanCount: Math.max(0, state.scanCount - 1) })),
  isAdFree: () => {
    const { isPremium, adFreeUntil } = get();
    return isPremium || Date.now() < adFreeUntil;
  },
  reset: () => set({ isPremium: false, groupCount: 0, scanCount: 0, adFreeUntil: 0 }),
}));

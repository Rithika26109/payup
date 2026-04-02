import { create } from 'zustand';
import type { User } from '@/types';
import { onAuthStateChanged } from '@/services/firebase/auth';
import { getUserProfile } from '@/services/firebase/firestore';

interface AuthState {
  user: User | null;
  firebaseUid: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  hasProfile: boolean;
  setUser: (user: User | null) => void;
  setFirebaseUid: (uid: string | null) => void;
  setLoading: (loading: boolean) => void;
  setHasProfile: (hasProfile: boolean) => void;
  reset: () => void;
  initialize: () => () => void;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  firebaseUid: null,
  isAuthenticated: false,
  isLoading: true,
  hasProfile: false,

  setUser: (user) => set({ user, isAuthenticated: !!user, hasProfile: !!user }),
  setFirebaseUid: (firebaseUid) => set({ firebaseUid }),
  setLoading: (isLoading) => set({ isLoading }),
  setHasProfile: (hasProfile) => set({ hasProfile }),
  reset: () =>
    set({
      user: null,
      firebaseUid: null,
      isAuthenticated: false,
      isLoading: false,
      hasProfile: false,
    }),

  /**
   * Initialize auth listener. Returns unsubscribe function.
   * Call this once in App.tsx on mount.
   */
  initialize: () => {
    set({ isLoading: true });

    const unsubscribe = onAuthStateChanged(async (firebaseUser) => {
      if (firebaseUser) {
        set({ firebaseUid: firebaseUser.uid, isAuthenticated: true });

        // Check if user has a Firestore profile
        try {
          const profile = await getUserProfile(firebaseUser.uid);
          if (profile) {
            set({ user: profile, hasProfile: true, isLoading: false });
          } else {
            set({ user: null, hasProfile: false, isLoading: false });
          }
        } catch {
          // Firestore may be unreachable (offline, placeholder config)
          set({ user: null, hasProfile: false, isLoading: false });
        }
      } else {
        set({
          user: null,
          firebaseUid: null,
          isAuthenticated: false,
          hasProfile: false,
          isLoading: false,
        });
      }
    });

    return unsubscribe;
  },
}));

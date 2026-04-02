import type { Timestamp } from 'firebase/firestore';

export interface User {
  uid: string;
  displayName: string;
  email: string | null;
  phoneNumber: string | null;
  phoneHash: string;
  photoURL: string | null;
  upiId: string | null;
  fcmToken: string | null;
  isPremium: boolean;
  premiumExpiresAt: Timestamp | null;
  scanCount: number;
  scanCountResetAt: Timestamp;
  groupIds: string[];
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export interface UserProfile {
  displayName: string;
  photoURL: string | null;
  upiId: string | null;
}

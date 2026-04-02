import type { Timestamp } from 'firebase/firestore';

export interface GroupMember {
  displayName: string;
  photoURL: string | null;
  upiId: string | null;
}

export interface Group {
  id: string;
  name: string;
  coverPhotoURL: string | null;
  createdBy: string;
  memberIds: string[];
  members: Record<string, GroupMember>;
  simplifiedDebts: Record<string, Record<string, number>>;
  totalExpenses: number;
  isArchived: boolean;
  inviteToken: string | null;
  inviteExpiresAt: Timestamp | null;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

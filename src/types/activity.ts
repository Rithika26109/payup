import type { Timestamp } from 'firebase/firestore';

export type ActivityType =
  | 'expense_added'
  | 'expense_edited'
  | 'expense_deleted'
  | 'settlement'
  | 'member_joined'
  | 'member_left';

export interface ActivityItem {
  id: string;
  type: ActivityType;
  actorUid: string;
  actorName: string;
  description: string;
  relatedId: string | null;
  createdAt: Timestamp;
}

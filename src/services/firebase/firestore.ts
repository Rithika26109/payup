import {
  doc,
  getDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  collection,
  query,
  where,
  orderBy,
  onSnapshot,
  serverTimestamp,
  Timestamp,
  arrayUnion,
  arrayRemove,
} from 'firebase/firestore';
import { db } from './config';
import type {
  User,
  Group,
  GroupMember,
  Expense,
  ExpenseItem,
  ActivityItem,
  ActivityType,
  Settlement,
} from '@/types';

/**
 * Check if a user profile exists in Firestore
 */
export async function getUserProfile(uid: string): Promise<User | null> {
  const docRef = doc(db, 'users', uid);
  const docSnap = await getDoc(docRef);

  if (docSnap.exists()) {
    return { uid, ...docSnap.data() } as User;
  }

  return null;
}

/**
 * Create a new user profile in Firestore
 */
export async function createUserProfile(
  uid: string,
  data: {
    displayName: string;
    email: string | null;
    phoneNumber: string | null;
    phoneHash: string;
    photoURL: string | null;
    upiId: string | null;
  },
): Promise<User> {
  const now = Timestamp.now();
  const userData: Omit<User, 'uid'> = {
    displayName: data.displayName,
    email: data.email,
    phoneNumber: data.phoneNumber,
    phoneHash: data.phoneHash,
    photoURL: data.photoURL,
    upiId: data.upiId,
    fcmToken: null,
    isPremium: false,
    premiumExpiresAt: null,
    scanCount: 0,
    scanCountResetAt: now,
    groupIds: [],
    createdAt: now,
    updatedAt: now,
  };

  const docRef = doc(db, 'users', uid);
  await setDoc(docRef, userData);

  return { uid, ...userData };
}

/**
 * Update an existing user profile
 */
export async function updateUserProfile(
  uid: string,
  data: Partial<Pick<User, 'displayName' | 'photoURL' | 'upiId' | 'fcmToken'>>,
): Promise<void> {
  const docRef = doc(db, 'users', uid);
  await updateDoc(docRef, {
    ...data,
    updatedAt: serverTimestamp(),
  });
}

// ==================== GROUP OPERATIONS ====================

/**
 * Create a new group. Creator is automatically added as a member.
 */
export async function createGroup(
  creatorUid: string,
  creatorProfile: GroupMember,
  name: string,
  coverPhotoURL: string | null = null,
): Promise<string> {
  const groupRef = doc(collection(db, 'groups'));
  const now = Timestamp.now();

  const groupData: Omit<Group, 'id'> = {
    name,
    coverPhotoURL,
    createdBy: creatorUid,
    memberIds: [creatorUid],
    members: { [creatorUid]: creatorProfile },
    simplifiedDebts: {},
    totalExpenses: 0,
    isArchived: false,
    inviteToken: null,
    inviteExpiresAt: null,
    createdAt: now,
    updatedAt: now,
  };

  await setDoc(groupRef, groupData);

  // Add group to creator's groupIds
  const userRef = doc(db, 'users', creatorUid);
  await updateDoc(userRef, {
    groupIds: arrayUnion(groupRef.id),
    updatedAt: serverTimestamp(),
  });

  return groupRef.id;
}

/**
 * Subscribe to all groups where user is a member. Returns unsubscribe function.
 */
export function subscribeToUserGroups(
  userId: string,
  onUpdate: (groups: Group[]) => void,
): () => void {
  const q = query(
    collection(db, 'groups'),
    where('memberIds', 'array-contains', userId),
    where('isArchived', '==', false),
  );

  return onSnapshot(q, (snapshot) => {
    const groups = snapshot.docs.map((d) => ({
      id: d.id,
      ...d.data(),
    })) as Group[];
    onUpdate(groups);
  });
}

/**
 * Subscribe to a single group. Returns unsubscribe function.
 */
export function subscribeToGroup(
  groupId: string,
  onUpdate: (group: Group | null) => void,
): () => void {
  const docRef = doc(db, 'groups', groupId);

  return onSnapshot(docRef, (snapshot) => {
    if (snapshot.exists()) {
      onUpdate({ id: snapshot.id, ...snapshot.data() } as Group);
    } else {
      onUpdate(null);
    }
  });
}

/**
 * Add a member to a group by their user ID
 */
export async function addMemberToGroup(
  groupId: string,
  userId: string,
  memberProfile: GroupMember,
): Promise<void> {
  const groupRef = doc(db, 'groups', groupId);
  await updateDoc(groupRef, {
    memberIds: arrayUnion(userId),
    [`members.${userId}`]: memberProfile,
    updatedAt: serverTimestamp(),
  });

  // Add group to user's groupIds
  const userRef = doc(db, 'users', userId);
  await updateDoc(userRef, {
    groupIds: arrayUnion(groupId),
    updatedAt: serverTimestamp(),
  });
}

/**
 * Remove a member from a group
 */
export async function removeMemberFromGroup(groupId: string, userId: string): Promise<void> {
  const groupRef = doc(db, 'groups', groupId);

  // Remove from memberIds array
  await updateDoc(groupRef, {
    memberIds: arrayRemove(userId),
    updatedAt: serverTimestamp(),
  });

  // Note: We don't delete members.{userId} to preserve historical expense data

  // Remove group from user's groupIds
  const userRef = doc(db, 'users', userId);
  await updateDoc(userRef, {
    groupIds: arrayRemove(groupId),
    updatedAt: serverTimestamp(),
  });
}

/**
 * Archive a group (soft delete)
 */
export async function archiveGroup(groupId: string): Promise<void> {
  const groupRef = doc(db, 'groups', groupId);
  await updateDoc(groupRef, {
    isArchived: true,
    updatedAt: serverTimestamp(),
  });
}

/**
 * Find a user by phone hash (for adding members by phone number)
 */
export async function findUserByPhoneHash(phoneHash: string): Promise<User | null> {
  const q = query(collection(db, 'users'), where('phoneHash', '==', phoneHash));

  return new Promise((resolve) => {
    const unsubscribe = onSnapshot(q, (snapshot) => {
      unsubscribe();
      if (snapshot.empty) {
        resolve(null);
      } else {
        const d = snapshot.docs[0];
        resolve({ uid: d.id, ...d.data() } as User);
      }
    });
  });
}

/**
 * Generate and store an invite token for a group
 */
export async function createInviteToken(groupId: string, creatorUid: string): Promise<string> {
  const token = Math.random().toString(36).substring(2, 10) + Date.now().toString(36);
  const expiresAt = Timestamp.fromDate(new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)); // 7 days

  // Store on group document
  const groupRef = doc(db, 'groups', groupId);
  await updateDoc(groupRef, {
    inviteToken: token,
    inviteExpiresAt: expiresAt,
    updatedAt: serverTimestamp(),
  });

  return token;
}

// ==================== EXPENSE OPERATIONS ====================

/**
 * Create an expense in a group and update simplified debts.
 */
export async function createExpense(
  groupId: string,
  data: {
    title: string;
    description: string | null;
    totalAmount: number;
    paidBy: Record<string, number>;
    items: ExpenseItem[];
    splits: Record<string, number>;
    billPhotoURL: string | null;
    ocrUsed: boolean;
    createdBy: string;
  },
): Promise<string> {
  const expenseRef = doc(collection(db, 'groups', groupId, 'expenses'));
  const now = Timestamp.now();

  await setDoc(expenseRef, {
    ...data,
    date: now,
    createdAt: now,
    updatedAt: now,
  });

  // Update group totalExpenses
  const groupRef = doc(db, 'groups', groupId);
  const groupSnap = await getDoc(groupRef);
  if (groupSnap.exists()) {
    const currentTotal = groupSnap.data().totalExpenses || 0;
    await updateDoc(groupRef, {
      totalExpenses: currentTotal + data.totalAmount,
      updatedAt: serverTimestamp(),
    });
  }

  // Create activity log
  await createActivityEntry(groupId, {
    type: 'expense_added',
    actorUid: data.createdBy,
    actorName: '', // Filled by caller
    description: `added ${data.title} — ₹${data.totalAmount.toFixed(2)}`,
    relatedId: expenseRef.id,
  });

  return expenseRef.id;
}

/**
 * Subscribe to expenses for a group (ordered by date desc). Returns unsubscribe.
 */
export function subscribeToExpenses(
  groupId: string,
  onUpdate: (expenses: Expense[]) => void,
): () => void {
  const q = query(collection(db, 'groups', groupId, 'expenses'), orderBy('date', 'desc'));

  return onSnapshot(q, (snapshot) => {
    const expenses = snapshot.docs.map((d) => ({
      id: d.id,
      ...d.data(),
    })) as Expense[];
    onUpdate(expenses);
  });
}

/**
 * Delete an expense and update group totals
 */
export async function deleteExpense(
  groupId: string,
  expenseId: string,
  amount: number,
): Promise<void> {
  const expenseRef = doc(db, 'groups', groupId, 'expenses', expenseId);
  await deleteDoc(expenseRef);

  const groupRef = doc(db, 'groups', groupId);
  const groupSnap = await getDoc(groupRef);
  if (groupSnap.exists()) {
    const currentTotal = groupSnap.data().totalExpenses || 0;
    await updateDoc(groupRef, {
      totalExpenses: Math.max(0, currentTotal - amount),
      updatedAt: serverTimestamp(),
    });
  }
}

/**
 * Update the simplified debts on a group document
 */
export async function updateGroupDebts(
  groupId: string,
  simplifiedDebts: Record<string, Record<string, number>>,
): Promise<void> {
  const groupRef = doc(db, 'groups', groupId);
  await updateDoc(groupRef, {
    simplifiedDebts,
    updatedAt: serverTimestamp(),
  });
}

// ==================== ACTIVITY LOG ====================

/**
 * Create an activity entry in a group
 */
export async function createActivityEntry(
  groupId: string,
  data: {
    type: ActivityType;
    actorUid: string;
    actorName: string;
    description: string;
    relatedId: string | null;
  },
): Promise<void> {
  const activityRef = doc(collection(db, 'groups', groupId, 'activity'));
  await setDoc(activityRef, {
    ...data,
    createdAt: Timestamp.now(),
  });
}

/**
 * Subscribe to activity feed for a group. Returns unsubscribe.
 */
export function subscribeToActivity(
  groupId: string,
  onUpdate: (items: ActivityItem[]) => void,
): () => void {
  const q = query(collection(db, 'groups', groupId, 'activity'), orderBy('createdAt', 'desc'));

  return onSnapshot(q, (snapshot) => {
    const items = snapshot.docs.map((d) => ({
      id: d.id,
      ...d.data(),
    })) as ActivityItem[];
    onUpdate(items);
  });
}

// ==================== SETTLEMENT OPERATIONS ====================

/**
 * Create a settlement in a group
 */
export async function createSettlement(
  groupId: string,
  data: {
    fromUid: string;
    toUid: string;
    amount: number;
    method: 'upi' | 'cash' | 'other';
    transactionId: string | null;
  },
): Promise<string> {
  const settlementRef = doc(collection(db, 'groups', groupId, 'settlements'));
  await setDoc(settlementRef, {
    ...data,
    status: 'confirmed',
    createdAt: Timestamp.now(),
    confirmedAt: Timestamp.now(),
  });

  return settlementRef.id;
}

/**
 * Subscribe to settlements for a group. Returns unsubscribe.
 */
export function subscribeToSettlements(
  groupId: string,
  onUpdate: (
    settlements: Array<{
      id: string;
      fromUid: string;
      toUid: string;
      amount: number;
      method: string;
      status: string;
      createdAt: Timestamp;
    }>,
  ) => void,
): () => void {
  const q = query(collection(db, 'groups', groupId, 'settlements'), orderBy('createdAt', 'desc'));

  return onSnapshot(q, (snapshot) => {
    const settlements = snapshot.docs.map((d) => ({
      id: d.id,
      ...d.data(),
    })) as Settlement[];
    onUpdate(settlements);
  });
}

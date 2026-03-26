import * as functions from 'firebase-functions';
import * as admin from 'firebase-admin';

if (!admin.apps.length) {
  admin.initializeApp();
}

/**
 * Firestore trigger: when a new expense is created, send push notifications
 * to all group members except the creator.
 */
export const onExpenseCreated = functions.firestore
  .document('groups/{groupId}/expenses/{expenseId}')
  .onCreate(async (snap, context) => {
    const { groupId } = context.params;
    const expense = snap.data();

    if (!expense) return;

    // Get group to find member IDs
    const groupDoc = await admin.firestore().doc(`groups/${groupId}`).get();
    const group = groupDoc.data();

    if (!group) return;

    const memberIds: string[] = group.memberIds || [];
    const creatorUid = expense.createdBy;

    // Get FCM tokens for all members except creator
    const tokens: string[] = [];
    for (const uid of memberIds) {
      if (uid === creatorUid) continue;
      const userDoc = await admin.firestore().doc(`users/${uid}`).get();
      const userData = userDoc.data();
      if (userData?.fcmToken) {
        tokens.push(userData.fcmToken);
      }
    }

    if (tokens.length === 0) return;

    // Send push notification via Expo Push API
    const messages = tokens.map((token) => ({
      to: token,
      sound: 'default' as const,
      title: group.name,
      body: `${expense.createdBy} added ${expense.title} — ₹${expense.totalAmount?.toFixed(2)}`,
      data: { groupId, expenseId: context.params.expenseId },
    }));

    try {
      // Using Expo Push API
      await fetch('https://exp.host/--/api/v2/push/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(messages),
      });
    } catch (error) {
      console.error('Failed to send push notifications:', error);
    }
  });

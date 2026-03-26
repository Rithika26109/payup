import * as Linking from 'expo-linking';

/**
 * Share a group invite link via WhatsApp
 */
export async function shareGroupInvite(
  groupName: string,
  inviteToken: string
): Promise<void> {
  const inviteUrl = `https://splitsmart.app/join/${inviteToken}`;
  const message =
    `Join my group "${groupName}" on SplitSmart!\n\n` +
    `Split bills the smart way — with GST, OCR scanning, and UPI settlement.\n\n` +
    `${inviteUrl}`;

  const whatsappUrl = `whatsapp://send?text=${encodeURIComponent(message)}`;

  const canOpen = await Linking.canOpenURL(whatsappUrl);
  if (canOpen) {
    await Linking.openURL(whatsappUrl);
  } else {
    // Fallback to generic share
    await Linking.openURL(
      `sms:?body=${encodeURIComponent(message)}`
    );
  }
}

/**
 * Share settlement summary via WhatsApp
 */
export async function shareSettlementSummary(
  groupName: string,
  debts: Array<{ fromName: string; toName: string; amount: number; upiId: string | null }>
): Promise<void> {
  let message = `SplitSmart — ${groupName}\n\n`;

  for (const debt of debts) {
    const upiInfo = debt.upiId ? ` (UPI: ${debt.upiId})` : '';
    message += `${debt.fromName} owes ${debt.toName}: ₹${debt.amount.toFixed(2)}${upiInfo}\n`;
  }

  message += `\nSettle via SplitSmart`;

  const whatsappUrl = `whatsapp://send?text=${encodeURIComponent(message)}`;

  const canOpen = await Linking.canOpenURL(whatsappUrl);
  if (canOpen) {
    await Linking.openURL(whatsappUrl);
  } else {
    await Linking.openURL(`sms:?body=${encodeURIComponent(message)}`);
  }
}

/**
 * Format currency in INR
 */
export function formatCurrency(amount: number): string {
  return `₹${amount.toFixed(2)}`;
}

import * as Linking from 'expo-linking';

/**
 * Build a UPI deep link URL for payment.
 * Opens GPay, PhonePe, Paytm, etc. with pre-filled details.
 */
export function buildUpiLink(params: {
  upiId: string;
  name: string;
  amount: number;
  note: string;
}): string {
  const { upiId, name, amount, note } = params;
  return `upi://pay?pa=${encodeURIComponent(upiId)}&pn=${encodeURIComponent(name)}&am=${amount.toFixed(2)}&cu=INR&tn=${encodeURIComponent(note)}`;
}

/**
 * Open UPI payment link
 */
export async function openUpiPayment(params: {
  upiId: string;
  name: string;
  amount: number;
  note: string;
}): Promise<boolean> {
  const url = buildUpiLink(params);
  const canOpen = await Linking.canOpenURL(url);

  if (canOpen) {
    await Linking.openURL(url);
    return true;
  }

  return false;
}

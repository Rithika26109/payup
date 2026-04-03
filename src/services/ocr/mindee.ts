import { uploadImage } from '@/services/firebase/storage';
import type { ExpenseItem } from '@/types';

interface ScannedItem {
  name: string;
  price: number;
}

/**
 * Scan a receipt image using the Mindee API via Cloud Function.
 * Uploads image to Firebase Storage, then calls the Cloud Function.
 *
 * @param imageUri - Local file URI of the captured bill photo
 * @param groupId - Group ID (used for storage path)
 * @returns Array of scanned items
 */
export async function scanReceipt(imageUri: string, groupId: string): Promise<ScannedItem[]> {
  // Upload image to Firebase Storage
  const timestamp = Date.now();
  const storagePath = `groups/${groupId}/bills/scan_${timestamp}.jpg`;
  const downloadUrl = await uploadImage(storagePath, imageUri);

  // TODO: Call Firebase Cloud Function with the download URL
  // const functions = getFunctions(app);
  // const scanReceiptFn = httpsCallable(functions, 'scanReceipt');
  // const result = await scanReceiptFn({ imageUrl: downloadUrl });
  // return result.data.items;

  // Placeholder: return empty array until Cloud Function is deployed
  if (__DEV__) console.log('OCR scan requested for:', downloadUrl);
  return [];
}

/**
 * Convert scanned items to ExpenseItem format
 */
export function scannedToExpenseItems(scanned: ScannedItem[]): ExpenseItem[] {
  return scanned.map((item) => ({
    name: item.name,
    price: item.price,
    splitType: 'all' as const,
    assignedTo: [],
    gstRate: 0 as const,
    gstAmount: 0,
  }));
}

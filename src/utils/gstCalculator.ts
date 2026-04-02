import type { ExpenseItem, GstRate } from '@/types';

/**
 * Calculate GST amount for a given price and rate
 */
export function calculateGst(price: number, rate: GstRate): number {
  return Math.round(((price * rate) / 100) * 100) / 100;
}

/**
 * Apply GST to all items, populating gstAmount field.
 * Returns new array (does not mutate).
 */
export function applyGstToItems(items: ExpenseItem[]): ExpenseItem[] {
  return items.map((item) => ({
    ...item,
    gstAmount: calculateGst(item.price, item.gstRate),
  }));
}

/**
 * Calculate total including GST for a single item
 */
export function itemTotalWithGst(item: ExpenseItem): number {
  return item.price + calculateGst(item.price, item.gstRate);
}

/**
 * Calculate grand total across all items including GST
 */
export function grandTotal(items: ExpenseItem[]): number {
  return items.reduce((sum, item) => sum + itemTotalWithGst(item), 0);
}

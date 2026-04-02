import type { ExpenseItem } from '@/types';
import { itemTotalWithGst } from './gstCalculator';

/**
 * Calculate how much each person owes for a single item.
 * Returns a map of uid → amount.
 *
 * Split modes:
 *   solo   → entire itemTotal to assignedTo[0]
 *   all    → itemTotal ÷ allMemberIds.length
 *   custom → itemTotal ÷ assignedTo.length
 *
 * Rounding: remainder (in paisa) goes to the first person in assignedTo.
 */
export function calculateItemSplit(item: ExpenseItem, allMemberIds: string[]): Map<string, number> {
  const result = new Map<string, number>();
  const total = itemTotalWithGst(item);

  if (total === 0) return result;

  let people: string[];

  switch (item.splitType) {
    case 'solo':
      // Full amount to the single assigned person
      people = item.assignedTo.length > 0 ? [item.assignedTo[0]] : allMemberIds.slice(0, 1);
      break;
    case 'all':
      people = allMemberIds;
      break;
    case 'custom':
      people = item.assignedTo.length > 0 ? item.assignedTo : allMemberIds;
      break;
    default:
      people = allMemberIds;
  }

  if (people.length === 0) return result;

  if (people.length === 1) {
    result.set(people[0], total);
    return result;
  }

  // Divide in paisa to avoid floating point issues
  const totalPaisa = Math.round(total * 100);
  const perPersonPaisa = Math.floor(totalPaisa / people.length);
  const remainderPaisa = totalPaisa - perPersonPaisa * people.length;

  for (let i = 0; i < people.length; i++) {
    const extra = i < remainderPaisa ? 1 : 0;
    const amountPaisa = perPersonPaisa + extra;
    result.set(people[i], amountPaisa / 100);
  }

  return result;
}

/**
 * Calculate the final split for an entire expense across all items.
 * Returns a map of uid → net amount (positive = owes money, negative = is owed).
 *
 * Steps:
 *   1. Sum per-person amounts across all items
 *   2. Subtract what each person paid
 *   3. Result: positive means they owe, negative means they are owed
 */
export function calculateExpenseSplits(
  items: ExpenseItem[],
  paidBy: Record<string, number>,
  allMemberIds: string[],
): Map<string, number> {
  // Step 1: Sum what each person owes across all items
  const owes = new Map<string, number>();

  for (const item of items) {
    const itemSplit = calculateItemSplit(item, allMemberIds);
    for (const [uid, amount] of itemSplit) {
      owes.set(uid, (owes.get(uid) || 0) + amount);
    }
  }

  // Step 2: Compute net balance (what they owe minus what they paid)
  const net = new Map<string, number>();

  // Everyone who has any involvement
  const allPeople = new Set([...owes.keys(), ...Object.keys(paidBy)]);

  for (const uid of allPeople) {
    const theyOwe = owes.get(uid) || 0;
    const theyPaid = paidBy[uid] || 0;
    const balance = Math.round((theyOwe - theyPaid) * 100) / 100;
    if (balance !== 0) {
      net.set(uid, balance);
    }
  }

  return net;
}

/**
 * Convert the splits map to a Record for Firestore storage.
 * This stores what each person owes (their share of the bill).
 */
export function splitsToRecord(
  items: ExpenseItem[],
  allMemberIds: string[],
): Record<string, number> {
  const owes: Record<string, number> = {};

  for (const item of items) {
    const itemSplit = calculateItemSplit(item, allMemberIds);
    for (const [uid, amount] of itemSplit) {
      owes[uid] = (owes[uid] || 0) + amount;
    }
  }

  // Round all values
  for (const uid of Object.keys(owes)) {
    owes[uid] = Math.round(owes[uid] * 100) / 100;
  }

  return owes;
}

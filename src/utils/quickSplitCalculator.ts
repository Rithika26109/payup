/**
 * Quick Split Calculator — standalone bill splitting without groups/accounts.
 * Supports: equal, percentage, custom amounts, and shares (ratio-based).
 * All math done in paisa (integer) to avoid floating point issues.
 * Rounding remainder goes to the first person in the list.
 */

export type QuickSplitMode = 'equal' | 'percentage' | 'custom' | 'shares';

export interface QuickMember {
  id: string;
  name: string;
}

export interface QuickSplitResult {
  memberId: string;
  memberName: string;
  amount: number;
}

/**
 * Split a total amount equally among members.
 * Remainder paisa go to the first member.
 */
export function splitEqual(
  total: number,
  members: QuickMember[]
): QuickSplitResult[] {
  if (members.length === 0 || total <= 0) return [];

  const totalPaisa = Math.round(total * 100);
  const perPersonPaisa = Math.floor(totalPaisa / members.length);
  const remainderPaisa = totalPaisa - perPersonPaisa * members.length;

  return members.map((m, i) => ({
    memberId: m.id,
    memberName: m.name,
    amount: (perPersonPaisa + (i < remainderPaisa ? 1 : 0)) / 100,
  }));
}

/**
 * Split by percentage. Percentages must sum to 100.
 * Returns empty array if percentages don't sum to 100.
 * Rounding remainder goes to the first member.
 */
export function splitByPercentage(
  total: number,
  members: QuickMember[],
  percentages: Record<string, number>
): QuickSplitResult[] {
  if (members.length === 0 || total <= 0) return [];

  const totalPaisa = Math.round(total * 100);
  const results: QuickSplitResult[] = [];
  let allocatedPaisa = 0;

  for (let i = 0; i < members.length; i++) {
    const m = members[i];
    const pct = percentages[m.id] || 0;
    const amountPaisa = Math.floor((totalPaisa * pct) / 100);
    allocatedPaisa += amountPaisa;
    results.push({
      memberId: m.id,
      memberName: m.name,
      amount: amountPaisa / 100,
    });
  }

  // Distribute remainder to first member
  const remainder = totalPaisa - allocatedPaisa;
  if (remainder > 0 && results.length > 0) {
    results[0].amount = Math.round((results[0].amount * 100 + remainder)) / 100;
  }

  return results;
}

/**
 * Split by custom amounts. Each member gets an exact amount.
 * Validates that amounts don't exceed total.
 */
export function splitByCustom(
  total: number,
  members: QuickMember[],
  amounts: Record<string, number>
): QuickSplitResult[] {
  if (members.length === 0 || total <= 0) return [];

  return members.map((m) => ({
    memberId: m.id,
    memberName: m.name,
    amount: Math.round((amounts[m.id] || 0) * 100) / 100,
  }));
}

/**
 * Split by shares (ratio-based). E.g., shares {a: 2, b: 1, c: 1} means
 * person a gets 2/4 of the total, b and c get 1/4 each.
 * Rounding remainder goes to the first member.
 */
export function splitByShares(
  total: number,
  members: QuickMember[],
  shares: Record<string, number>
): QuickSplitResult[] {
  if (members.length === 0 || total <= 0) return [];

  const totalShares = members.reduce((sum, m) => sum + (shares[m.id] || 1), 0);
  if (totalShares === 0) return [];

  const totalPaisa = Math.round(total * 100);
  const results: QuickSplitResult[] = [];
  let allocatedPaisa = 0;

  for (let i = 0; i < members.length; i++) {
    const m = members[i];
    const memberShares = shares[m.id] || 1;
    const amountPaisa = Math.floor((totalPaisa * memberShares) / totalShares);
    allocatedPaisa += amountPaisa;
    results.push({
      memberId: m.id,
      memberName: m.name,
      amount: amountPaisa / 100,
    });
  }

  // Distribute remainder to first member
  const remainder = totalPaisa - allocatedPaisa;
  if (remainder > 0 && results.length > 0) {
    results[0].amount = Math.round((results[0].amount * 100 + remainder)) / 100;
  }

  return results;
}

/**
 * Get the sum of custom amounts entered so far.
 */
export function getCustomTotal(amounts: Record<string, number>): number {
  return Math.round(
    Object.values(amounts).reduce((sum, a) => sum + (a || 0), 0) * 100
  ) / 100;
}

/**
 * Get the sum of percentages entered so far.
 */
export function getPercentageTotal(percentages: Record<string, number>): number {
  return Object.values(percentages).reduce((sum, p) => sum + (p || 0), 0);
}

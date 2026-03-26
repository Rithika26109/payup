export interface Transaction {
  from: string;
  to: string;
  amount: number;
}

/**
 * Simplify debts to the minimum number of transactions.
 *
 * Algorithm:
 *   1. Compute net balance for each person
 *   2. Separate into debtors (net > 0, they owe) and creditors (net < 0, they are owed)
 *   3. Sort both by absolute amount descending
 *   4. Greedy match: largest debtor pays largest creditor min(both amounts)
 *   5. Repeat until all balanced
 *
 * @param balances - Map of uid → net amount (positive = owes, negative = is owed)
 * @returns Minimum list of transactions to settle all debts
 */
export function simplifyDebts(balances: Map<string, number>): Transaction[] {
  const transactions: Transaction[] = [];

  // Separate into debtors and creditors
  const debtors: Array<{ uid: string; amount: number }> = [];
  const creditors: Array<{ uid: string; amount: number }> = [];

  for (const [uid, balance] of balances) {
    const rounded = Math.round(balance * 100) / 100;
    if (rounded > 0.005) {
      debtors.push({ uid, amount: rounded });
    } else if (rounded < -0.005) {
      creditors.push({ uid, amount: Math.abs(rounded) });
    }
  }

  // Sort by amount descending
  debtors.sort((a, b) => b.amount - a.amount);
  creditors.sort((a, b) => b.amount - a.amount);

  let i = 0;
  let j = 0;

  while (i < debtors.length && j < creditors.length) {
    const debtor = debtors[i];
    const creditor = creditors[j];
    const amount = Math.min(debtor.amount, creditor.amount);

    if (amount > 0.005) {
      transactions.push({
        from: debtor.uid,
        to: creditor.uid,
        amount: Math.round(amount * 100) / 100,
      });
    }

    debtor.amount = Math.round((debtor.amount - amount) * 100) / 100;
    creditor.amount = Math.round((creditor.amount - amount) * 100) / 100;

    if (debtor.amount < 0.005) i++;
    if (creditor.amount < 0.005) j++;
  }

  return transactions;
}

/**
 * Compute simplified debts for an entire group given all expense splits and settlements.
 *
 * @param expenseSplits - Array of per-expense net balances (from calculateExpenseSplits)
 * @param settlements - Array of completed settlements
 * @returns Simplified debts as a nested Record (debtor → creditor → amount)
 */
export function computeGroupDebts(
  expenseSplits: Array<Map<string, number>>,
  settlements: Array<{ fromUid: string; toUid: string; amount: number }>
): Record<string, Record<string, number>> {
  // Aggregate all balances
  const netBalances = new Map<string, number>();

  for (const splits of expenseSplits) {
    for (const [uid, amount] of splits) {
      netBalances.set(uid, (netBalances.get(uid) || 0) + amount);
    }
  }

  // Apply settlements (a settlement of X from A to B reduces A's debt by X and B's credit by X)
  for (const settlement of settlements) {
    netBalances.set(
      settlement.fromUid,
      (netBalances.get(settlement.fromUid) || 0) - settlement.amount
    );
    netBalances.set(
      settlement.toUid,
      (netBalances.get(settlement.toUid) || 0) + settlement.amount
    );
  }

  // Simplify
  const transactions = simplifyDebts(netBalances);

  // Convert to nested Record
  const debts: Record<string, Record<string, number>> = {};
  for (const txn of transactions) {
    if (!debts[txn.from]) debts[txn.from] = {};
    debts[txn.from][txn.to] = txn.amount;
  }

  return debts;
}

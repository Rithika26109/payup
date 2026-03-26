import { simplifyDebts, computeGroupDebts } from '@/utils/debtSimplifier';

describe('simplifyDebts', () => {
  test('2 people — simple case', () => {
    const balances = new Map([
      ['A', 100],  // A owes 100
      ['B', -100], // B is owed 100
    ]);
    const result = simplifyDebts(balances);
    expect(result).toHaveLength(1);
    expect(result[0]).toEqual({ from: 'A', to: 'B', amount: 100 });
  });

  test('3 people — one creditor, two debtors', () => {
    const balances = new Map([
      ['A', 60],   // A owes 60
      ['B', 40],   // B owes 40
      ['C', -100], // C is owed 100
    ]);
    const result = simplifyDebts(balances);
    expect(result).toHaveLength(2);
    // A pays C 60, B pays C 40
    expect(result).toContainEqual({ from: 'A', to: 'C', amount: 60 });
    expect(result).toContainEqual({ from: 'B', to: 'C', amount: 40 });
  });

  test('3 people — circular debts simplified', () => {
    const balances = new Map([
      ['A', 50],   // A owes 50
      ['B', -20],  // B is owed 20
      ['C', -30],  // C is owed 30
    ]);
    const result = simplifyDebts(balances);
    // Should only need 2 transactions max
    expect(result.length).toBeLessThanOrEqual(2);
    // Total paid by A should be 50
    const totalFromA = result
      .filter((t) => t.from === 'A')
      .reduce((s, t) => s + t.amount, 0);
    expect(totalFromA).toBe(50);
  });

  test('5 people — complex debts', () => {
    const balances = new Map([
      ['A', 100],
      ['B', 50],
      ['C', -80],
      ['D', -40],
      ['E', -30],
    ]);
    const result = simplifyDebts(balances);
    // Sum of all "from" amounts should equal sum of all "to" amounts
    const totalPaid = result.reduce((s, t) => s + t.amount, 0);
    expect(totalPaid).toBe(150);
    // Should be minimized — at most 4 transactions for 5 people
    expect(result.length).toBeLessThanOrEqual(4);
  });

  test('everyone balanced — no transactions', () => {
    const balances = new Map([
      ['A', 0],
      ['B', 0],
    ]);
    const result = simplifyDebts(balances);
    expect(result).toHaveLength(0);
  });

  test('tiny amounts below threshold — ignored', () => {
    const balances = new Map([
      ['A', 0.001],
      ['B', -0.001],
    ]);
    const result = simplifyDebts(balances);
    expect(result).toHaveLength(0);
  });

  test('single person — no transactions', () => {
    const balances = new Map([['A', 0]]);
    const result = simplifyDebts(balances);
    expect(result).toHaveLength(0);
  });
});

describe('computeGroupDebts', () => {
  test('single expense, no settlements', () => {
    const splits = [
      new Map([
        ['A', -200], // owed
        ['B', 100],
        ['C', 100],
      ]),
    ];
    const result = computeGroupDebts(splits, []);
    // B→A 100, C→A 100
    expect(result['B']?.['A']).toBe(100);
    expect(result['C']?.['A']).toBe(100);
  });

  test('with settlement reducing debt', () => {
    const splits = [
      new Map([
        ['A', -200],
        ['B', 100],
        ['C', 100],
      ]),
    ];
    const settlements = [{ fromUid: 'B', toUid: 'A', amount: 100 }];
    const result = computeGroupDebts(splits, settlements);
    // B settled, only C→A remains
    expect(result['B']).toBeUndefined();
    expect(result['C']?.['A']).toBe(100);
  });

  test('multiple expenses aggregated', () => {
    const splits = [
      new Map([['A', -100], ['B', 100]]),
      new Map([['B', -50], ['A', 50]]),
    ];
    const result = computeGroupDebts(splits, []);
    // Net: A owes -50 (owed 50), B owes 50
    // Wait: A: -100 + 50 = -50 (owed); B: 100 + (-50) = 50 (owes)
    expect(result['B']?.['A']).toBe(50);
  });
});

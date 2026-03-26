import { calculateItemSplit, calculateExpenseSplits, splitsToRecord } from '@/utils/splitCalculator';
import { ExpenseItem } from '@/types';

const makeItem = (
  price: number,
  splitType: 'solo' | 'all' | 'custom',
  assignedTo: string[] = [],
  gstRate: 0 | 5 | 12 | 18 = 0
): ExpenseItem => ({
  name: 'Test',
  price,
  splitType,
  assignedTo,
  gstRate,
  gstAmount: price * gstRate / 100,
});

const members = ['A', 'B', 'C', 'D'];

describe('calculateItemSplit', () => {
  test('split all — equal division among 4', () => {
    const item = makeItem(100, 'all');
    const result = calculateItemSplit(item, members);
    expect(result.get('A')).toBe(25);
    expect(result.get('B')).toBe(25);
    expect(result.get('C')).toBe(25);
    expect(result.get('D')).toBe(25);
  });

  test('split all — uneven division with rounding', () => {
    const item = makeItem(100, 'all');
    const threeMembers = ['A', 'B', 'C'];
    const result = calculateItemSplit(item, threeMembers);
    // 100 / 3 = 33.33... → 33.34 + 33.33 + 33.33
    expect(result.get('A')).toBe(33.34);
    expect(result.get('B')).toBe(33.33);
    expect(result.get('C')).toBe(33.33);
    // Sum should equal 100
    const sum = (result.get('A')! + result.get('B')! + result.get('C')!);
    expect(Math.round(sum * 100) / 100).toBe(100);
  });

  test('solo — full amount to one person', () => {
    const item = makeItem(349, 'solo', ['A']);
    const result = calculateItemSplit(item, members);
    expect(result.get('A')).toBe(349);
    expect(result.has('B')).toBe(false);
  });

  test('custom — split among selected people', () => {
    const item = makeItem(200, 'custom', ['A', 'B']);
    const result = calculateItemSplit(item, members);
    expect(result.get('A')).toBe(100);
    expect(result.get('B')).toBe(100);
    expect(result.has('C')).toBe(false);
    expect(result.has('D')).toBe(false);
  });

  test('custom — uneven split among 3', () => {
    const item = makeItem(100, 'custom', ['A', 'B', 'C']);
    const result = calculateItemSplit(item, members);
    expect(result.get('A')).toBe(33.34);
    expect(result.get('B')).toBe(33.33);
    expect(result.get('C')).toBe(33.33);
  });

  test('zero price item', () => {
    const item = makeItem(0, 'all');
    const result = calculateItemSplit(item, members);
    expect(result.size).toBe(0);
  });

  test('solo with no assignedTo falls back to first member', () => {
    const item = makeItem(100, 'solo', []);
    const result = calculateItemSplit(item, members);
    expect(result.get('A')).toBe(100);
  });

  test('includes GST in split', () => {
    const item = makeItem(100, 'all', [], 18);
    // Total = 100 + 18 = 118; 118 / 4 = 29.50
    const result = calculateItemSplit(item, members);
    expect(result.get('A')).toBe(29.50);
    expect(result.get('B')).toBe(29.50);
  });

  test('GST on solo item — full GST to one person', () => {
    const item = makeItem(100, 'solo', ['B'], 18);
    const result = calculateItemSplit(item, members);
    expect(result.get('B')).toBe(118);
    expect(result.has('A')).toBe(false);
  });

  test('GST on custom item — GST split only among selected', () => {
    const item = makeItem(100, 'custom', ['A', 'C'], 18);
    // Total = 118 / 2 = 59
    const result = calculateItemSplit(item, members);
    expect(result.get('A')).toBe(59);
    expect(result.get('C')).toBe(59);
    expect(result.has('B')).toBe(false);
  });

  test('single member group', () => {
    const item = makeItem(500, 'all');
    const result = calculateItemSplit(item, ['A']);
    expect(result.get('A')).toBe(500);
  });

  test('large group — 10 members, rounding', () => {
    const tenMembers = Array.from({ length: 10 }, (_, i) => `M${i}`);
    const item = makeItem(100, 'all');
    const result = calculateItemSplit(item, tenMembers);
    let total = 0;
    for (const amount of result.values()) {
      total += amount;
    }
    expect(Math.round(total * 100) / 100).toBe(100);
  });
});

describe('calculateExpenseSplits', () => {
  test('single item, single payer — 3 people', () => {
    const items = [makeItem(300, 'all')];
    const paidBy = { A: 300 };
    const result = calculateExpenseSplits(items, paidBy, ['A', 'B', 'C']);
    // Each owes 100. A paid 300, so A is owed 200.
    expect(result.get('A')).toBe(-200); // negative = owed
    expect(result.get('B')).toBe(100);  // positive = owes
    expect(result.get('C')).toBe(100);
  });

  test('mixed split modes', () => {
    const items = [
      makeItem(349, 'solo', ['A']),     // A: 349
      makeItem(149, 'all'),              // Each: 37.25
      makeItem(299, 'custom', ['A', 'B']), // A: 149.50, B: 149.50
    ];
    const paidBy = { A: 797 }; // total = 349 + 149 + 299 = 797
    const result = calculateExpenseSplits(items, paidBy, ['A', 'B', 'C', 'D']);

    // A owes: 349 + 37.25 + 149.50 = 535.75, paid 797 → net = -261.25 (owed)
    // B owes: 37.25 + 149.50 = 186.75
    // C owes: 37.25
    // D owes: 37.25
    expect(result.get('A')).toBe(-261.25);
    expect(result.get('B')).toBe(186.75);
    expect(result.get('C')).toBe(37.25);
    expect(result.get('D')).toBe(37.25);
  });

  test('multiple payers', () => {
    const items = [makeItem(600, 'all')];
    const paidBy = { A: 400, B: 200 };
    const result = calculateExpenseSplits(items, paidBy, ['A', 'B', 'C']);
    // Each owes 200
    // A: 200 - 400 = -200 (owed)
    // B: 200 - 200 = 0
    // C: 200
    expect(result.get('A')).toBe(-200);
    expect(result.has('B')).toBe(false); // 0 balance not included
    expect(result.get('C')).toBe(200);
  });

  test('all items solo — no splitting needed', () => {
    const items = [
      makeItem(100, 'solo', ['A']),
      makeItem(200, 'solo', ['B']),
    ];
    const paidBy = { A: 300 };
    const result = calculateExpenseSplits(items, paidBy, ['A', 'B']);
    // A owes 100, paid 300 → -200
    // B owes 200 → 200
    expect(result.get('A')).toBe(-200);
    expect(result.get('B')).toBe(200);
  });

  test('with GST', () => {
    const items = [makeItem(100, 'all', [], 18)];
    // Total = 118, split 4 ways = 29.50 each
    const paidBy = { A: 118 };
    const result = calculateExpenseSplits(items, paidBy, ['A', 'B', 'C', 'D']);
    expect(result.get('A')).toBe(-88.5);
    expect(result.get('B')).toBe(29.5);
  });

  test('empty items', () => {
    const result = calculateExpenseSplits([], { A: 0 }, ['A', 'B']);
    expect(result.size).toBe(0);
  });
});

describe('splitsToRecord', () => {
  test('returns what each person owes', () => {
    const items = [makeItem(200, 'all')];
    const result = splitsToRecord(items, ['A', 'B']);
    expect(result['A']).toBe(100);
    expect(result['B']).toBe(100);
  });

  test('handles mixed modes', () => {
    const items = [
      makeItem(100, 'solo', ['A']),
      makeItem(100, 'all'),
    ];
    const result = splitsToRecord(items, ['A', 'B']);
    expect(result['A']).toBe(150); // 100 solo + 50 split
    expect(result['B']).toBe(50);  // 50 split
  });
});

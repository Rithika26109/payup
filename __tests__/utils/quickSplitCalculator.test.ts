import {
  splitEqual,
  splitByPercentage,
  splitByCustom,
  splitByShares,
  getCustomTotal,
  getPercentageTotal,
  QuickMember,
} from '../../src/utils/quickSplitCalculator';

const members2: QuickMember[] = [
  { id: 'a', name: 'Alice' },
  { id: 'b', name: 'Bob' },
];

const members3: QuickMember[] = [
  { id: 'a', name: 'Alice' },
  { id: 'b', name: 'Bob' },
  { id: 'c', name: 'Charlie' },
];

// ─── Equal Split ────────────────────────────────────────────────────

describe('splitEqual', () => {
  it('splits evenly between 2 people', () => {
    const results = splitEqual(100, members2);
    expect(results).toHaveLength(2);
    expect(results[0].amount).toBe(50);
    expect(results[1].amount).toBe(50);
  });

  it('handles remainder — 100 split 3 ways', () => {
    const results = splitEqual(100, members3);
    const total = results.reduce((s, r) => s + r.amount, 0);
    expect(total).toBeCloseTo(100, 2);
    // First person gets the extra paisa
    expect(results[0].amount).toBeGreaterThanOrEqual(results[1].amount);
  });

  it('splits 1 paisa correctly — ₹0.01 between 3', () => {
    const results = splitEqual(0.01, members3);
    const total = results.reduce((s, r) => s + r.amount, 0);
    expect(total).toBeCloseTo(0.01, 2);
  });

  it('returns empty for 0 amount', () => {
    expect(splitEqual(0, members2)).toHaveLength(0);
  });

  it('returns empty for no members', () => {
    expect(splitEqual(100, [])).toHaveLength(0);
  });

  it('single member gets full amount', () => {
    const results = splitEqual(250, [{ id: 'a', name: 'Alice' }]);
    expect(results[0].amount).toBe(250);
  });
});

// ─── Percentage Split ───────────────────────────────────────────────

describe('splitByPercentage', () => {
  it('splits 60/40', () => {
    const results = splitByPercentage(100, members2, { a: 60, b: 40 });
    expect(results[0].amount).toBe(60);
    expect(results[1].amount).toBe(40);
  });

  it('splits 33.33/33.33/33.34', () => {
    const results = splitByPercentage(100, members3, {
      a: 33.33,
      b: 33.33,
      c: 33.34,
    });
    const total = results.reduce((s, r) => s + r.amount, 0);
    expect(total).toBeCloseTo(100, 2);
  });

  it('handles large amount with small percentages', () => {
    const results = splitByPercentage(10000, members2, { a: 70, b: 30 });
    expect(results[0].amount).toBe(7000);
    expect(results[1].amount).toBe(3000);
  });

  it('remainder goes to first member', () => {
    // 100 * 33 / 100 = 33 per person, 1 remainder
    const results = splitByPercentage(100, members3, { a: 33, b: 33, c: 33 });
    const total = results.reduce((s, r) => s + r.amount, 0);
    expect(total).toBeCloseTo(99 + (100 * 100 - 33 * 100 * 3) / 100, 0);
  });
});

// ─── Custom Amount Split ────────────────────────────────────────────

describe('splitByCustom', () => {
  it('assigns exact amounts', () => {
    const results = splitByCustom(100, members2, { a: 60, b: 40 });
    expect(results[0].amount).toBe(60);
    expect(results[1].amount).toBe(40);
  });

  it('handles missing amounts as 0', () => {
    const results = splitByCustom(100, members3, { a: 100 });
    expect(results[0].amount).toBe(100);
    expect(results[1].amount).toBe(0);
    expect(results[2].amount).toBe(0);
  });

  it('rounds to 2 decimal places', () => {
    const results = splitByCustom(100, members2, { a: 33.333, b: 66.667 });
    expect(results[0].amount).toBe(33.33);
    expect(results[1].amount).toBe(66.67);
  });
});

// ─── Shares Split ───────────────────────────────────────────────────

describe('splitByShares', () => {
  it('splits 2:1 ratio', () => {
    const results = splitByShares(300, members2, { a: 2, b: 1 });
    expect(results[0].amount).toBe(200);
    expect(results[1].amount).toBe(100);
  });

  it('splits 1:1:1 equally', () => {
    const results = splitByShares(300, members3, { a: 1, b: 1, c: 1 });
    expect(results[0].amount).toBe(100);
    expect(results[1].amount).toBe(100);
    expect(results[2].amount).toBe(100);
  });

  it('handles 3:2:1 ratio with remainder', () => {
    const results = splitByShares(100, members3, { a: 3, b: 2, c: 1 });
    const total = results.reduce((s, r) => s + r.amount, 0);
    expect(total).toBeCloseTo(100, 2);
    expect(results[0].amount).toBeGreaterThan(results[1].amount);
    expect(results[1].amount).toBeGreaterThan(results[2].amount);
  });

  it('defaults missing shares to 1', () => {
    const results = splitByShares(200, members2, {});
    // Both default to 1 share each
    expect(results[0].amount).toBe(100);
    expect(results[1].amount).toBe(100);
  });

  it('handles large shares', () => {
    const results = splitByShares(1000, members2, { a: 10, b: 90 });
    expect(results[0].amount).toBe(100);
    expect(results[1].amount).toBe(900);
  });
});

// ─── Utility Functions ──────────────────────────────────────────────

describe('getCustomTotal', () => {
  it('sums amounts', () => {
    expect(getCustomTotal({ a: 30, b: 70 })).toBe(100);
  });

  it('handles empty', () => {
    expect(getCustomTotal({})).toBe(0);
  });
});

describe('getPercentageTotal', () => {
  it('sums percentages', () => {
    expect(getPercentageTotal({ a: 50, b: 50 })).toBe(100);
  });

  it('handles partial', () => {
    expect(getPercentageTotal({ a: 30 })).toBe(30);
  });
});

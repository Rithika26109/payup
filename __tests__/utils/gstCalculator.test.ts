import { calculateGst, applyGstToItems, itemTotalWithGst, grandTotal } from '@/utils/gstCalculator';
import { ExpenseItem } from '@/types';

const makeItem = (price: number, gstRate: 0 | 5 | 12 | 18): ExpenseItem => ({
  name: 'Test',
  price,
  splitType: 'all',
  assignedTo: [],
  gstRate,
  gstAmount: 0,
});

describe('calculateGst', () => {
  test('0% GST returns 0', () => {
    expect(calculateGst(100, 0)).toBe(0);
  });

  test('5% GST on ₹200', () => {
    expect(calculateGst(200, 5)).toBe(10);
  });

  test('12% GST on ₹500', () => {
    expect(calculateGst(500, 12)).toBe(60);
  });

  test('18% GST on ₹349', () => {
    expect(calculateGst(349, 18)).toBe(62.82);
  });

  test('18% GST on ₹100', () => {
    expect(calculateGst(100, 18)).toBe(18);
  });

  test('handles zero price', () => {
    expect(calculateGst(0, 18)).toBe(0);
  });

  test('rounds to 2 decimal places', () => {
    expect(calculateGst(33.33, 18)).toBe(6);
  });
});

describe('applyGstToItems', () => {
  test('populates gstAmount on all items', () => {
    const items = [makeItem(100, 18), makeItem(200, 5)];
    const result = applyGstToItems(items);
    expect(result[0].gstAmount).toBe(18);
    expect(result[1].gstAmount).toBe(10);
  });

  test('does not mutate original items', () => {
    const items = [makeItem(100, 18)];
    const result = applyGstToItems(items);
    expect(items[0].gstAmount).toBe(0);
    expect(result[0].gstAmount).toBe(18);
  });
});

describe('itemTotalWithGst', () => {
  test('adds GST to price', () => {
    expect(itemTotalWithGst(makeItem(349, 18))).toBe(349 + 62.82);
  });
});

describe('grandTotal', () => {
  test('sums all items with GST', () => {
    const items = [makeItem(100, 18), makeItem(200, 5)];
    // 100+18 + 200+10 = 328
    expect(grandTotal(items)).toBe(328);
  });
});

import { describe, expect, it } from 'vitest';
import { formatMoney } from './formatMoney';

describe('formatMoney', () => {
  it('formats USD with symbol, grouping and two decimals', () => {
    expect(formatMoney(1234.5, 'USD')).toBe('$1,234.50');
  });

  it('formats INR with symbol and grouping', () => {
    expect(formatMoney(1850000, 'INR')).toBe('₹18,50,000.00');
  });

  it('formats JPY with no decimal places', () => {
    expect(formatMoney(1234, 'JPY')).toBe('¥1,234');
  });

  it('formats EUR with symbol and two decimals', () => {
    expect(formatMoney(9900.1, 'EUR')).toBe('€9,900.10');
  });
});
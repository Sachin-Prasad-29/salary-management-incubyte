import { decimalTransformer } from './decimal.transformer';

describe('decimalTransformer', () => {
  describe('from (database → entity)', () => {
    it('converts a numeric string into a number', () => {
      expect(decimalTransformer.from('1850000.50')).toBe(1850000.5);
    });

    it('keeps null as null', () => {
      expect(decimalTransformer.from(null)).toBeNull();
    });
  });

  describe('to (entity → database)', () => {
    it('passes a number through unchanged', () => {
      expect(decimalTransformer.to(1500)).toBe(1500);
    });

    it('keeps null as null', () => {
      expect(decimalTransformer.to(null)).toBeNull();
    });
  });
});

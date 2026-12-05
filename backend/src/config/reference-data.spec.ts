import {
  COUNTRIES,
  EXCHANGE_RATES,
  currencyForCountry,
  isSupportedCountry,
} from './reference-data';

describe('reference data', () => {
  it('has unique country codes', () => {
    const codes = COUNTRIES.map((country) => country.code);
    expect(new Set(codes).size).toBe(codes.length);
  });

  it('has a USD exchange rate for every country currency', () => {
    for (const country of COUNTRIES) {
      expect(EXCHANGE_RATES.toUsd[country.currency]).toBeGreaterThan(0);
    }
  });

  it('values USD at exactly 1', () => {
    expect(EXCHANGE_RATES.toUsd.USD).toBe(1);
  });

  it('records the date the exchange rates were taken', () => {
    expect(EXCHANGE_RATES.asOf).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });

  describe('currencyForCountry', () => {
    it('returns the currency of a supported country', () => {
      expect(currencyForCountry('IN')).toBe('INR');
      expect(currencyForCountry('US')).toBe('USD');
    });

    it('throws for an unsupported country', () => {
      expect(() => currencyForCountry('XX')).toThrow('Unsupported country: XX');
    });
  });

  describe('isSupportedCountry', () => {
    it('is true for a supported country and false otherwise', () => {
      expect(isSupportedCountry('DE')).toBe(true);
      expect(isSupportedCountry('XX')).toBe(false);
    });
  });
});

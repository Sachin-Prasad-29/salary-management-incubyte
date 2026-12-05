export interface Country {
  code: string;
  name: string;
  currency: string;
}

export const COUNTRIES: readonly Country[] = [
  { code: 'US', name: 'United States', currency: 'USD' },
  { code: 'GB', name: 'United Kingdom', currency: 'GBP' },
  { code: 'IN', name: 'India', currency: 'INR' },
  { code: 'DE', name: 'Germany', currency: 'EUR' },
  { code: 'CA', name: 'Canada', currency: 'CAD' },
  { code: 'AU', name: 'Australia', currency: 'AUD' },
  { code: 'SG', name: 'Singapore', currency: 'SGD' },
  { code: 'JP', name: 'Japan', currency: 'JPY' },
];

export const COUNTRY_CODES: readonly string[] = COUNTRIES.map(
  (country) => country.code,
);

export interface ExchangeRates {
  asOf: string;
  /** USD value of one unit of each currency. */
  toUsd: Readonly<Record<string, number>>;
}

/** Static snapshot (see decision D-03). */
export const EXCHANGE_RATES: ExchangeRates = {
  asOf: '2026-12-01',
  toUsd: {
    USD: 1,
    GBP: 1.27,
    INR: 0.012,
    EUR: 1.08,
    CAD: 0.73,
    AUD: 0.66,
    SGD: 0.75,
    JPY: 0.0067,
  },
};

export function isSupportedCountry(code: string): boolean {
  return COUNTRIES.some((country) => country.code === code);
}

export function currencyForCountry(code: string): string {
  const country = COUNTRIES.find((candidate) => candidate.code === code);
  if (!country) {
    throw new Error(`Unsupported country: ${code}`);
  }
  return country.currency;
}

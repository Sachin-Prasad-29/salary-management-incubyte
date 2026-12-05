/** Locales chosen so grouping/symbols stay deterministic across machines. */
const LOCALE_BY_CURRENCY: Record<string, string> = {
  INR: 'en-IN',
};

export function formatMoney(amount: number, currency: string): string {
  const locale = LOCALE_BY_CURRENCY[currency] ?? 'en-US';
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
  }).format(amount);
}

export interface SqlFragment {
  sql: string;
  parameters: (string | number)[];
}

/**
 * Builds `VALUES ($n::text, $n+1::numeric), ...` for a `rates(currency, rate_to_usd)` CTE.
 * Currency codes and rates are bound as parameters, never interpolated.
 */
export function ratesValuesClause(
  rates: Readonly<Record<string, number>>,
  firstParameterIndex = 1,
): SqlFragment {
  const entries = Object.entries(rates);
  if (entries.length === 0) {
    throw new Error('At least one exchange rate is required');
  }

  const rows = entries.map((_, index) => {
    const position = firstParameterIndex + index * 2;
    return `($${position}::text, $${position + 1}::numeric)`;
  });

  return { sql: `VALUES ${rows.join(', ')}`, parameters: entries.flat() };
}

export function toNumber(value: string | number | null): number {
  return value === null ? 0 : Number(value);
}

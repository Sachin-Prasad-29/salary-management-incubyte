import { ratesValuesClause, toNumber } from './usd-conversion';

describe('ratesValuesClause', () => {
  it('builds a parameterised VALUES list with one row per currency', () => {
    expect(ratesValuesClause({ USD: 1, GBP: 1.27 })).toEqual({
      sql: 'VALUES ($1::text, $2::numeric), ($3::text, $4::numeric)',
      parameters: ['USD', 1, 'GBP', 1.27],
    });
  });

  it('numbers parameters from the given starting index', () => {
    expect(ratesValuesClause({ INR: 0.012 }, 3)).toEqual({
      sql: 'VALUES ($3::text, $4::numeric)',
      parameters: ['INR', 0.012],
    });
  });

  it('never interpolates currency codes into the SQL', () => {
    const { sql } = ratesValuesClause({ "USD'; DROP TABLE employees;--": 1 });

    expect(sql).not.toContain('DROP');
  });

  it('rejects an empty rate table', () => {
    expect(() => ratesValuesClause({})).toThrow(
      'At least one exchange rate is required',
    );
  });
});

describe('toNumber', () => {
  it('converts a numeric string returned by Postgres', () => {
    expect(toNumber('76666.67')).toBe(76666.67);
  });

  it('passes numbers through', () => {
    expect(toNumber(42)).toBe(42);
  });

  it('treats null (an aggregate over no rows) as 0', () => {
    expect(toNumber(null)).toBe(0);
  });
});

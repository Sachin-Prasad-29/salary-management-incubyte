import { ValueTransformer } from 'typeorm';

/** Postgres returns `numeric` columns as strings to avoid precision loss. */
export const decimalTransformer: ValueTransformer = {
  to: (value: number | null): number | null => value,
  from: (value: string | null): number | null =>
    value === null ? null : Number(value),
};

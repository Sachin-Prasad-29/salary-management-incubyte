const UNIQUE_VIOLATION = '23505';

interface PostgresError {
  code?: string;
  detail?: string;
}

export function isUniqueViolation(error: unknown): error is PostgresError {
  return (
    typeof error === 'object' &&
    error !== null &&
    (error as PostgresError).code === UNIQUE_VIOLATION
  );
}

/** Extracts the column from a Postgres detail such as `Key (email)=(a@b.c) already exists.` */
export function violatedColumn(error: PostgresError): string | undefined {
  return /Key \(([^)]+)\)/.exec(error.detail ?? '')?.[1];
}

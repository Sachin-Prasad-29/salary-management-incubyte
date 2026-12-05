const baseUrl = import.meta.env.VITE_API_BASE_URL ?? '/api';

export class ApiError extends Error {
  readonly statusCode: number;
  readonly error?: string;

  constructor(statusCode: number, message: string, error?: string) {
    super(message);
    this.name = 'ApiError';
    this.statusCode = statusCode;
    this.error = error;
  }
}

type QueryValue = string | number | boolean | null | undefined;

export function buildQuery(params: Record<string, QueryValue>): string {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null || value === '') continue;
    search.set(key, String(value));
  }
  return search.toString();
}

function formatMessage(message: string | string[]): string {
  return Array.isArray(message) ? message.join('; ') : message;
}

export async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${baseUrl}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers ?? {}),
    },
    ...init,
  });

  if (!response.ok) {
    let message = response.statusText || 'Request failed';
    let error: string | undefined;
    let statusCode = response.status;

    try {
      const body = (await response.json()) as {
        statusCode?: number;
        message?: string | string[];
        error?: string;
      };
      if (body.message !== undefined) message = formatMessage(body.message);
      if (body.error) error = body.error;
      if (body.statusCode) statusCode = body.statusCode;
    } catch {
      // non-JSON error body — keep statusText
    }

    throw new ApiError(statusCode, message, error);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return (await response.json()) as T;
}

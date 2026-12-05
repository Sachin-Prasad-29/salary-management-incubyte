import { apiFetch } from './client';
import type { MetaFilters } from './types';

export function getMetaFilters(): Promise<MetaFilters> {
  return apiFetch<MetaFilters>('/meta/filters');
}

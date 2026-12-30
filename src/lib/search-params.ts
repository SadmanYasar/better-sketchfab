import type { SearchFilterState } from '../types';

export function buildSketchfabSearchParams(
  filters: SearchFilterState,
  count = 24,
): Record<string, string> {
  const p: Record<string, string> = {
    count: String(count),
    sort_by: filters.sortBy || 'relevance',
    downloadable: filters.downloadableOnly ? '1' : '0',
  };

  if (filters.query) p.q = filters.query;
  if (filters.category) p.categories = filters.category;
  if (filters.pbrOnly) p.pbr_type = 'pbr';
  if (filters.animatedOnly) p.animated = '1';
  if (filters.riggedOnly) p.rigged = '1';
  if (filters.staffpickedOnly) p.staffpicked = '1';
  if (filters.soundOnly) p.sound = '1';
  if (filters.restrictedSearch) p.restricted = '1';
  if (filters.license) p.licenses = filters.license;
  if (filters.maxFaces !== undefined) p.max_face_count = String(filters.maxFaces);
  if (filters.minFaces !== undefined) p.min_face_count = String(filters.minFaces);
  if (filters.date) p.date = filters.date;
  if (filters.modelType) p.is_ai = filters.modelType === 'ai' ? 'true' : 'false';

  return p;
}

export function isEnabledFlag(value: unknown): boolean {
  return value === true || value === 'true' || value === '1' || value === 1;
}

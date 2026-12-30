import { createFileRoute } from '@tanstack/react-router';
import App from '../App';
import { buildSketchfabSearchParams } from '../lib/search-params';
import { searchSketchfabModels } from '../lib/sketchfabServerFns';
import type { HomeSearch } from '../types';
import { fromHomeSearch, normalizeSearch } from '../types';

function asSearchString(value: unknown): string {
  return typeof value === 'string' ? value : '';
}

function parseOptionalNumber(value: unknown): number | undefined {
  if (value === undefined || value === null || value === '') return undefined;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : undefined;
}

export const Route = createFileRoute('/')({
  validateSearch: (search: Record<string, unknown>): HomeSearch => {
    const result: Record<string, unknown> = {};
    const q = asSearchString(search.q);
    const category = asSearchString(search.category);
    const sort = asSearchString(search.sort);
    const license = asSearchString(search.license);
    const date = asSearchString(search.date);
    const type = asSearchString(search.type);
    const view = asSearchString(search.view);
    const minFaces = parseOptionalNumber(search.minFaces);
    const maxFaces = parseOptionalNumber(search.maxFaces);

    if (q) result.q = q;
    if (category) result.category = category;
    if (sort && sort !== 'relevance') result.sort = sort;
    if (search.downloadable === 'false' || search.downloadable === false)
      result.downloadable = false;
    if (search.staffpicked === 'true' || search.staffpicked === true) result.staffpicked = true;
    if (search.pbr === 'true' || search.pbr === true) result.pbr = true;
    if (search.animated === 'true' || search.animated === true) result.animated = true;
    if (search.rigged === 'true' || search.rigged === true) result.rigged = true;
    if (search.sound === 'true' || search.sound === true) result.sound = true;
    if (search.restricted === 'true' || search.restricted === true) result.restricted = true;
    if (license) result.license = license;
    if (minFaces !== undefined) result.minFaces = minFaces;
    if (maxFaces !== undefined) result.maxFaces = maxFaces;
    if (date) result.date = date;
    if (type) result.type = type;
    if (view && view !== 'grid') result.view = view;
    return result as unknown as HomeSearch;
  },
  loaderDeps: ({ search }) => search,
  loader: async ({ deps }: { deps: HomeSearch }) => {
    const filters = fromHomeSearch(normalizeSearch(deps as unknown as Record<string, unknown>));
    return searchSketchfabModels({ data: buildSketchfabSearchParams(filters) });
  },
  component: App,
});

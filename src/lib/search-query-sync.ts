export interface SearchQuerySyncState {
  urlQuery: string;
  lastCommittedQuery: string;
  localQuery: string;
}

export interface SearchQuerySyncResult {
  localQuery: string;
  lastCommittedQuery: string;
  cancelPending: boolean;
}

/**
 * Keep the in-progress search input when a debounced URL update lands.
 * Only adopt the URL value when it changed for a reason other than our own commit
 * (back/forward, reset, shared links).
 */
export function readBrowserSearchQuery(): string | null {
  if (typeof window === 'undefined') return null;
  return new URLSearchParams(window.location.search).get('q') ?? '';
}

export function syncLocalQueryFromUrl(state: SearchQuerySyncState): SearchQuerySyncResult {
  if (state.urlQuery === state.lastCommittedQuery) {
    return {
      localQuery: state.localQuery,
      lastCommittedQuery: state.lastCommittedQuery,
      cancelPending: false,
    };
  }

  return {
    localQuery: state.urlQuery,
    lastCommittedQuery: state.urlQuery,
    cancelPending: true,
  };
}

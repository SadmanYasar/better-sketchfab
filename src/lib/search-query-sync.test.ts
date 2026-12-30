import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { syncLocalQueryFromUrl } from './search-query-sync.ts';

describe('syncLocalQueryFromUrl', () => {
  it('keeps in-progress typing when the URL catches up to our own commit', () => {
    const result = syncLocalQueryFromUrl({
      urlQuery: 'me',
      lastCommittedQuery: 'me',
      localQuery: 'mech',
    });

    assert.equal(result.localQuery, 'mech');
    assert.equal(result.lastCommittedQuery, 'me');
    assert.equal(result.cancelPending, false);
  });

  it('adopts the URL query after back/forward or an external reset', () => {
    const result = syncLocalQueryFromUrl({
      urlQuery: 'drone',
      lastCommittedQuery: 'mech',
      localQuery: 'mech',
    });

    assert.equal(result.localQuery, 'drone');
    assert.equal(result.lastCommittedQuery, 'drone');
    assert.equal(result.cancelPending, true);
  });

  it('clears the input when navigation removes the query', () => {
    const result = syncLocalQueryFromUrl({
      urlQuery: '',
      lastCommittedQuery: 'lowpoly',
      localQuery: 'lowpoly',
    });

    assert.equal(result.localQuery, '');
    assert.equal(result.cancelPending, true);
  });
});

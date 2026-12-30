import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { fromHomeSearch, normalizeSearch } from '../types.ts';
import { buildSketchfabSearchParams, isEnabledFlag } from './search-params.ts';

const baseFilters = fromHomeSearch(normalizeSearch({}));

describe('buildSketchfabSearchParams', () => {
  it('requests downloadable models by default', () => {
    const params = buildSketchfabSearchParams(baseFilters);
    assert.equal(params.downloadable, '1');
  });

  it('includes non-downloadable models when the downloadable filter is off', () => {
    const params = buildSketchfabSearchParams({ ...baseFilters, downloadableOnly: false });
    assert.equal(params.downloadable, '0');
  });

  it('passes through query and technical filters', () => {
    const params = buildSketchfabSearchParams({
      ...baseFilters,
      query: 'mech',
      pbrOnly: true,
      animatedOnly: true,
      minFaces: 1000,
      maxFaces: 50000,
    });

    assert.equal(params.q, 'mech');
    assert.equal(params.pbr_type, 'pbr');
    assert.equal(params.animated, '1');
    assert.equal(params.min_face_count, '1000');
    assert.equal(params.max_face_count, '50000');
  });
});

describe('normalizeSearch', () => {
  it('treats omitted downloadable as enabled', () => {
    assert.equal(normalizeSearch({}).downloadable, true);
    assert.equal(fromHomeSearch(normalizeSearch({})).downloadableOnly, true);
  });

  it('honors downloadable=false from the URL', () => {
    assert.equal(normalizeSearch({ downloadable: false }).downloadable, false);
    assert.equal(normalizeSearch({ downloadable: 'false' }).downloadable, false);
  });
});

describe('isEnabledFlag', () => {
  it('accepts Sketchfab 1/0 and true/false flag values', () => {
    assert.equal(isEnabledFlag('1'), true);
    assert.equal(isEnabledFlag('true'), true);
    assert.equal(isEnabledFlag('0'), false);
    assert.equal(isEnabledFlag(''), false);
  });
});

import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { escapeHtml, jsonForScript } from './html.ts';

describe('escapeHtml', () => {
  it('escapes markup from OAuth error strings', () => {
    assert.equal(escapeHtml(`<img src=x onerror=alert(1)>`), '&lt;img src=x onerror=alert(1)&gt;');
  });
});

describe('jsonForScript', () => {
  it('prevents script-tag breakouts in inline JSON', () => {
    assert.equal(jsonForScript('</script>'), '"\\u003c/script>"');
  });
});

'use strict';

const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.join(__dirname, '..');
const read = (rel) => fs.readFileSync(path.join(root, rel), 'utf8');

function load() {
  const window = {};
  vm.runInNewContext(read('nickey-sites.js'), { window, document: {}, encodeURIComponent, setTimeout });
  return window;
}

const defaults = Array.from(read('nickey-shared.js').matchAll(/\{name:"([^"]+)",\s+limit:/g), (m) => m[1]);

describe('site addresses and tank directions', () => {
  const w = load();

  it('ties every entry to exactly one built-in customer', () => {
    w.ND_SITES.forEach((site) => {
      const hits = defaults.filter((name) => w.ndSiteFor(name) === site);
      assert.equal(hits.length, 1, `${site.address}: ${hits.join(', ')}`);
    });
  });

  it('does not show another plant\'s directions', () => {
    assert.notEqual(w.ndSiteFor('Mountaire Siler City'), w.ndSiteFor('Mountaire Lumber Bridge'));
    assert.equal(w.ndSiteFor('Somewhere New'), null);
    assert.equal(w.ndSiteFor(''), null);
  });

  it('keeps log-ins out of the public file', () => {
    assert.doesNotMatch(JSON.stringify(w.ND_SITES), /password|user ?name/i);
  });

  it('asks Android which GPS app to use', () => {
    assert.match(w.ndMapLink('1 A St', 'Linux; Android 15'), /^geo:0,0\?q=1%20A%20St$/);
    assert.match(w.ndMapLink('1 A St', 'iPhone'), /^https:\/\/www\.google\.com\/maps\//);
  });

  it('is loaded by the page and cached for offline use', () => {
    assert.match(read('index.html'), /src="nickey-sites\.js"/);
    assert.match(read('index.html'), /id="siteCard"/);
    assert.match(read('index.html'), /id="siteToggle"[^>]*onclick="ndToggleSite\(\)"/);
    assert.match(read('sw.js'), /'\.\/nickey-sites\.js'/);
  });
});

describe('every default place', () => {
  it('has an address', () => {
    const { ndSiteFor } = load();
    assert.ok(defaults.length > 20);
    assert.deepEqual(defaults.filter((n) => !(ndSiteFor(n) && ndSiteFor(n).address)), []);
  });
});

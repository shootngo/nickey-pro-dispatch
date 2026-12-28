const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

/* Load ndsync.js with a fake phone: a saved sign-in whose one-hour pass has run out. */
function boot(opts = {}) {
  const data = { ndsync_loginHint: 'driver@example.com', ndsync_lastPushAt: '2026-01-01T00:00:00.000Z' };
  const calls = [];
  const els = {};
  const el = (id) => els[id] || (els[id] = { id, style: {}, classList: { add() {}, remove() {} }, addEventListener() {}, appendChild() {}, insertBefore() {} });
  const localStorage = {
    getItem: (k) => (k in data ? data[k] : null),
    setItem: (k, v) => { data[k] = String(v); },
    removeItem: (k) => { delete data[k]; }
  };
  let tokenConfig;
  const google = { accounts: { oauth2: { initTokenClient: (cfg) => { tokenConfig = cfg; return { requestAccessToken: (o) => calls.push(['token', o]) }; } } } };
  const window = { addEventListener() {}, location: { pathname: '/' }, google };
  const document = {
    readyState: 'complete', addEventListener() {}, dispatchEvent() {},
    getElementById: (id) => (id === 'ndsyncMenuItem' ? null : el(id)),
    querySelector: () => null, createElement: () => el('new'), head: el('head'), body: el('body')
  };
  const sandbox = { window, document, localStorage, google, navigator: { onLine: true, userAgent: 'Android' }, console: { log() {}, error() {} }, setTimeout: (fn, ms) => { if (ms === 100) fn(); return 1; }, clearTimeout() {}, Promise, Event: function () {} };
  vm.createContext(sandbox);
  if (opts.real) {
    window.localStorage = localStorage;
    vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'nickey-persist.js'), 'utf8'), sandbox);
  }
  vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'ndsync.js'), 'utf8'), sandbox);
  return { sync: window.NDSync, sandbox, localStorage, data, calls, els, config: () => tokenConfig };
}

test('a save with an expired pass says it is not sent, and a save tap asks for a new one once', () => {
  const app = boot();
  app.localStorage.setItem('nickeyBuys', '[{"id":"BUY-1"}]');
  assert.match(app.els.ndsyncPillText.textContent, /Not sent yet/);
  assert.strictEqual(app.sync.hasUnsent(), true);
  assert.strictEqual(app.sync.renewOnTap(), true);
  assert.strictEqual(app.sync.renewOnTap(), false);
  assert.strictEqual(app.calls.length, 1);
  assert.strictEqual(app.calls[0][1].prompt, '');
});

test('a typed draft alone is not reported as an unsent record', () => {
  const app = boot();
  app.localStorage.setItem('nickeyDraftLoad', '{}');
  assert.strictEqual(app.sync.hasUnsent(), false);
});

test('a renewed pass pulls and merges Drive before it uploads, so trips there are not overwritten', async () => {
  const app = boot({ real: true });
  const trip = (id) => ({ id, pickup: id, date: '2026-01-02' });
  let remote = { version: 1, keys: { nickeySavedRecords: { value: JSON.stringify([trip('1')]), updatedAt: '2026-01-02T00:00:00.000Z' } } };
  const uploads = [];
  app.sandbox.fetch = async (url, opts = {}) => {
    if (opts.method === 'PATCH' && url.includes('/upload/')) {
      uploads.push(JSON.parse(opts.body.split('\r\n\r\n')[2].split('\r\n--')[0]));
    }
    const body = url.includes('alt=media') ? remote : { files: [{ id: 'f1', name: 'x' }], id: 'new' };
    return { ok: true, status: 200, json: async () => JSON.parse(JSON.stringify(body)) };
  };
  const settle = () => new Promise((r) => setImmediate(r));
  const grant = async () => { app.config().callback({ access_token: 't', expires_in: '3600' }); for (let i = 0; i < 40; i++) await settle(); };
  app.sync.signIn();
  for (let i = 0; i < 5; i++) await settle();
  app.sync.renewOnTap();
  await grant();
  app.localStorage.setItem('nickeySavedRecords', JSON.stringify([trip('1'), trip('2')]));
  remote = { version: 1, keys: { nickeySavedRecords: { value: JSON.stringify([trip('1'), trip('3')]), updatedAt: new Date().toISOString() } } };
  uploads.length = 0;
  await grant();
  const sent = JSON.parse(uploads[0].keys.nickeySavedRecords.value).map((t) => t.id).sort();
  assert.deepStrictEqual(sent, ['1', '2', '3']);
});

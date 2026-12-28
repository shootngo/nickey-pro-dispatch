const test = require('node:test');
const assert = require('node:assert');
const buys = require('../nickey-buys.js');
const persist = require('../nickey-persist.js');

test('a removed buy stays removed after merging an older copy', () => {
  const old = [{ id: 'BUY-1', date: '2000-01-01', updatedAt: '1' }];
  const gone = [{ id: 'BUY-1', date: '2000-01-01', updatedAt: '2', deleted: true }];
  assert.strictEqual(buys.merge(old, gone)[0].deleted, true);
  const m = persist.mergeSyncKey('nickeyBuys', JSON.stringify(gone), '2', JSON.stringify(old), '1');
  assert.strictEqual(JSON.parse(m.value)[0].deleted, true);
});

test('buys from both sides are kept', () => {
  const m = persist.mergeSyncKey('nickeyBuys', '[{"id":"a","updatedAt":"1"}]', '1', '[{"id":"b","updatedAt":"1"}]', '2');
  assert.strictEqual(JSON.parse(m.value).length, 2);
});

test('rates update by name and add new customers', () => {
  const out = buys.applyRates([{ name: 'Acme', pay: 1, limit: 9 }], [{ name: 'acme', pay: 2 }, { name: 'New', pay: 3 }, { name: 'Bad', pay: 0 }]);
  assert.strictEqual(out.customers.length, 2);
  assert.strictEqual(out.customers[0].pay, 2);
  assert.strictEqual(out.customers[0].limit, 9);
  assert.strictEqual(out.changes.length, 2);
});

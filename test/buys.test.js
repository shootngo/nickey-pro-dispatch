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

test('a typed pay stays until the pay sheets show a new number, and the old one is kept', () => {
  const first = buys.applyRates([{ name: 'Acme', pay: 500 }], [{ name: 'Acme', pay: 200 }], '2');
  assert.strictEqual(first.customers[0].pay, 200);
  assert.strictEqual(first.customers[0].wasPay, 500);
  const typed = [Object.assign({}, first.customers[0], { pay: 300 })];
  const same = buys.applyRates(typed, [{ name: 'Acme', pay: 200 }], '3');
  assert.strictEqual(same.customers[0].pay, 300);
  assert.strictEqual(same.touched, false);
  const newer = buys.applyRates(typed, [{ name: 'Acme', pay: 250 }], '4');
  assert.strictEqual(newer.customers[0].pay, 250);
  assert.strictEqual(newer.customers[0].wasPay, 300);
});

test('a newer pay on the phone is not undone by an older Drive copy', () => {
  const phone = JSON.stringify([{ name: 'Acme', pay: 2, updatedAt: '2026-12-28' }]);
  const drive = JSON.stringify([{ name: 'Acme', pay: 1 }]);
  const m = persist.mergeSyncKey('nickeyCustomers', phone, '2', drive, '1');
  assert.strictEqual(JSON.parse(m.value)[0].pay, 2);
  const other = persist.mergeSyncKey('nickeyCustomers', drive, '1', phone, '2');
  assert.strictEqual(JSON.parse(other.value)[0].pay, 2);
});

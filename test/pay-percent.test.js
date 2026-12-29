'use strict';

const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.join(__dirname, '..');
const read = (rel) => fs.readFileSync(path.join(root, rel), 'utf8');

function load(seed) {
  const store = new Map(Object.entries(seed || {}));
  const localStorage = {
    getItem: (k) => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => { store.set(k, String(v)); },
    removeItem: (k) => { store.delete(k); },
  };
  const window = {};
  vm.runInNewContext(read('nickey-shared.js'), { window, localStorage, document: { addEventListener() {} }, navigator: {}, console, setTimeout });
  const pay = (name) => window.ndLoadCustomers().find((c) => c.name === name).pay;
  return { window, store, pay };
}

describe('pay percent', () => {
  it('leaves a phone that already used the app as it was', () => {
    const saved = JSON.stringify([{ name: 'Maxson', limit: 0, pay: 400 }]);
    const { window, store, pay } = load({ currentDriver: 'A Driver', nickeyCustomers: saved });
    assert.equal(window.ndPayPercent(), 80);
    assert.equal(pay('Maxson'), 400);
    assert.equal(pay('Mountaire Siler City'), 4000);
    assert.equal(store.get('nickeyCustomers'), saved);
  });

  it('shows no built-in pay on a new phone until the driver answers, then theirs', () => {
    const { window, store, pay } = load();
    assert.equal(window.ndPayPercent(), 0);
    assert.ok(window.ndLoadCustomers().every((c) => c.pay === 0));
    assert.equal(store.get('ndPayPercent'), 'ask');
    assert.equal(window.ndSetPayPercent('73'), true);
    assert.equal(pay('Mountaire Siler City'), 3650);
  });

  it('still asks if the driver closed the question and came back', () => {
    const { window } = load({ ndPayPercent: 'ask', currentDriver: 'New Driver' });
    assert.equal(window.ndPayPercent(), 0);
  });

  it('refigures built-in pay on a change and keeps a typed one', () => {
    const { window, pay } = load({ ndPayPercent: '73' });
    const list = window.ndLoadCustomers();
    list.find((c) => c.name === 'WSC').pay = 999;
    window.ndSaveCustomers(list);
    window.ndSetPayPercent(80);
    assert.equal(pay('WSC'), 999);
    assert.equal(pay('Mountaire Siler City'), 4000);
  });

  it('rejects a number that is not a percent', () => {
    const { window } = load({ ndPayPercent: '73' });
    for (const bad of ['', '0', '101', 'abc']) assert.equal(window.ndSetPayPercent(bad), false);
    assert.equal(window.ndPayPercent(), 73);
  });
});

const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const sandbox = { console, localStorage: { getItem: () => null, setItem() {} } };
sandbox.window = sandbox;
vm.createContext(sandbox);
vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'nickey-shared.js'), 'utf8'), sandbox);
const list = (x) => JSON.parse(JSON.stringify(x));

test('trailer numbers are tidied, kept once and grouped in number order', () => {
  assert.deepStrictEqual(
    list(sandbox.ndTidyTrailers(['DV20084', 'iso134907', 'SD 55-20', 'Sd77', 'SD 37', 'DV-18118', 'SD 77'])),
    ['SD 37', 'SD 55-20', 'SD 77', 'ISO 134907', 'DV 18118', 'DV 20084']);
});

test('a number off paperwork finds its trailer, and only when there is no doubt', () => {
  const have = ['SD 94', 'ISO 134915'];
  assert.strictEqual(sandbox.ndMatchTrailer('134915', have), 'ISO 134915');
  assert.strictEqual(sandbox.ndMatchTrailer('sd-94', have), 'SD 94');
  assert.strictEqual(sandbox.ndMatchTrailer('4915', have), '');
  assert.strictEqual(sandbox.ndMatchTrailer('94', ['SD 94', 'DV 94']), '');
});

test('built-in places are added A to Z without changing a saved one', () => {
  const out = list(sandbox.ndTidyCustomers([{ name: 'maxson', pay: 1 }, { name: 'My Own Place', pay: 2 }]));
  const names = out.map((c) => c.name);
  assert.deepStrictEqual(names, names.slice().sort((a, b) => a.localeCompare(b, 'en', { sensitivity: 'base' })));
  assert.strictEqual(out.filter((c) => c.name.toLowerCase() === 'maxson').length, 1);
  assert.strictEqual(out.find((c) => c.name === 'maxson').pay, 1);
  assert.ok(names.includes('My Own Place') && names.includes('Tyson Dardanelle Arkansas'));
});

/* nickey-buys.js (V 9.8)
   Things the driver paid for and should get back (light, gas, reefer fuel, wash).
   Stored in localStorage 'nickeyBuys', which Drive sync carries, so the list can be
   checked against pay sheets. Deleting marks an entry, so sync cannot bring it back.
   Also: load newer pay rates from nickey-pay-rates.json in the driver's own Drive.
   No pay figures live in this file. */
(function (root) {
  'use strict';
  var KEY = 'nickeyBuys';
  var RATES_FILE = 'nickey-pay-rates.json';

  function parse(raw) {
    try { var v = JSON.parse(raw || '[]'); return Array.isArray(v) ? v : []; } catch (e) { return []; }
  }

  /* Union by id; the later updatedAt wins. */
  function merge(a, b) {
    var byId = {};
    (a || []).concat(b || []).forEach(function (x) {
      if (!x || !x.id) return;
      var old = byId[x.id];
      if (!old || String(x.updatedAt || '') > String(old.updatedAt || '')) byId[x.id] = x;
    });
    return Object.keys(byId).map(function (k) { return byId[k]; }).sort(function (p, q) {
      return String(q.date).localeCompare(String(p.date)) || String(q.id).localeCompare(String(p.id));
    });
  }

  /* Set pay by customer name (any case); unknown names are added. A rate is applied
     only when the pay-sheet number for that place differs from the last one applied,
     so a number the driver typed stays until a newer sheet number arrives. The
     replaced number is kept in wasPay. */
  function applyRates(customers, rates, now) {
    var list = (customers || []).map(function (c) { return Object.assign({}, c); });
    var changes = [];
    var touched = false;
    var stamp = now || new Date().toISOString();
    (rates || []).forEach(function (r) {
      var pay = Number(r && r.pay);
      if (!r || !r.name || !(pay > 0)) return;
      var hit = list.filter(function (c) {
        return String(c.name).trim().toLowerCase() === String(r.name).trim().toLowerCase();
      })[0];
      if (!hit) {
        list.push({ name: r.name, limit: 0, pay: pay, address: '', sheetPay: pay, updatedAt: stamp });
        changes.push(r.name + ': new, $' + pay.toFixed(2));
        touched = true;
        return;
      }
      if (Number(hit.sheetPay) === pay) return;
      var old = Number(hit.pay) || 0;
      if (old !== pay) {
        changes.push(hit.name + ': ' + (old ? '$' + old.toFixed(2) + ' to ' : '') + '$' + pay.toFixed(2));
        hit.wasPay = old;
        hit.pay = pay;
      }
      hit.sheetPay = pay;
      hit.updatedAt = stamp;
      touched = true;
    });
    return { customers: list, changes: changes, touched: touched };
  }

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { merge: merge, applyRates: applyRates, parse: parse };
    return;
  }

  function load() { return parse(root.localStorage.getItem(KEY)); }
  function store(list) { root.localStorage.setItem(KEY, JSON.stringify(list)); }
  function el(id) { return document.getElementById(id); }
  function today() {
    var d = new Date();
    return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  }

  function render() {
    var box = el('buyList');
    box.textContent = '';
    var live = merge(load(), []).filter(function (x) { return !x.deleted; });
    if (!live.length) { box.textContent = 'Nothing saved yet.'; return; }
    live.forEach(function (x) {
      var row = document.createElement('div');
      row.style.cssText = 'display:flex;gap:8px;align-items:center;padding:10px 0;border-bottom:1px solid #333;';
      var text = document.createElement('div');
      text.style.cssText = 'flex:1;min-width:0;';
      text.textContent = x.date + '  ' + x.what + '  $' + Number(x.amount).toFixed(2) + (x.note ? '  ' + x.note : '');
      var del = document.createElement('button');
      del.textContent = '✕';
      del.style.cssText = 'padding:10px 14px;background:#3a2a2a;color:#ff8888;border:none;border-radius:6px;';
      del.onclick = function () {
        if (!root.confirm('Remove this one?')) return;
        store(load().map(function (y) {
          return y.id === x.id ? Object.assign({}, y, { deleted: true, updatedAt: new Date().toISOString() }) : y;
        }));
        render();
      };
      row.appendChild(text);
      row.appendChild(del);
      box.appendChild(row);
    });
  }

  root.openBuys = function () {
    if (root.toggleMenu) root.toggleMenu();
    el('buyDate').value = today();
    el('buysOverlay').style.display = 'flex';
    render();
  };
  root.closeBuys = function () { el('buysOverlay').style.display = 'none'; };
  root.addBuy = function () {
    var amount = parseFloat(el('buyAmount').value);
    if (!(amount > 0)) { root.alert('Put in the amount first.'); return; }
    var now = new Date().toISOString();
    var list = load();
    list.push({
      id: 'BUY-' + Date.now(), date: el('buyDate').value || today(), what: el('buyWhat').value,
      amount: Math.round(amount * 100) / 100, note: el('buyNote').value.trim(), updatedAt: now
    });
    store(list);
    if (root.NDSync && root.NDSync.renewOnTap) root.NDSync.renewOnTap();
    el('buyAmount').value = '';
    el('buyNote').value = '';
    render();
  };

  var SEEN = 'nickeyRatesSeen';
  var busy = false;

  /* Applies pay-sheet rates and says what changed. Returns null if the phone could not save them. */
  root.ndApplyRates = function (rates) {
    var out = applyRates(root.ndLoadCustomers(), rates);
    if (out.touched) {
      if (root.ndSaveCustomers(out.customers) === false) return null;
      if (root.reloadHamburgerLists) root.reloadHamburgerLists();
    }
    if (out.changes.length) {
      root.alert('Pay rates updated from your pay sheets:\n\n' + out.changes.join('\n') +
        '\n\nAn earlier number can be put back in Settings, Customers.');
    }
    return out;
  };

  /* Reads the newest rates file in the driver's Drive and applies what changed.
     force: the button was tapped, so read it again and say what happened. */
  root.ndAutoRates = function (force) {
    var sync = root.NDSync;
    if (!sync || !sync.isSignedIn()) {
      if (force) root.alert('Sign in to Cloud Sync first, then try again.');
      return Promise.resolve();
    }
    if (busy) return Promise.resolve();
    busy = true;
    var auth = { headers: { Authorization: 'Bearer ' + sync.getAccessToken() } };
    var q = encodeURIComponent("name='" + RATES_FILE + "' and trashed=false and 'me' in owners");
    function get(url) {
      return root.fetch(url, auth).then(function (r) {
        if (!r.ok) throw new Error('Drive said ' + r.status);
        return r.json();
      });
    }
    return get('https://www.googleapis.com/drive/v3/files?orderBy=modifiedTime%20desc&fields=files(id,modifiedTime)&q=' + q)
      .then(function (found) {
        var file = found.files && found.files[0];
        if (!file) throw new Error('No ' + RATES_FILE + ' in your Drive yet');
        var mark = file.id + ' ' + file.modifiedTime;
        if (!force && root.localStorage.getItem(SEEN) === mark) return null;
        return get('https://www.googleapis.com/drive/v3/files/' + file.id + '?alt=media').then(function (data) {
          var out = root.ndApplyRates(data && data.rates);
          if (!out) throw new Error('Could not save the rates on this phone');
          root.localStorage.setItem(SEEN, mark);
          if (!out.changes.length && force) root.alert('Your rates already match.');
          return out;
        });
      })
      .catch(function (e) {
        if (force) root.alert('Could not load rates: ' + e.message);
        else if (root.console) root.console.log('Rates not loaded', e.message);
      })
      .then(function (out) { busy = false; return out; });
  };
  root.ndUpdateRates = function () { return root.ndAutoRates(true); };
  // ndsync says this after it has pulled from Drive with a good sign-in.
  if (root.document) root.document.addEventListener('ndsync:fresh', function () { root.ndAutoRates(false); });
})(typeof window !== 'undefined' ? window : this);

/* nickey-dropbox.js (V 10.0)
   Sends trips, buys, customers and trailers to the driver's own "drop box" (a Google Apps Script
   on the owner's account) every time they are saved. No Google sign-in on the phone.
   Off until the drop box address and secret code are typed in once. Both stay on this phone only.
   Pay rates come back with each send. No pay figures or secrets live in this file. */
(function (root) {
  'use strict';
  var URL_KEY = 'nickeyDropBoxUrl';
  var CODE_KEY = 'nickeyDropBoxCode';
  var DIRTY_KEY = 'nickeyDropBoxDirty';
  var SENT_KEY = 'nickeyDropBoxSentAt';
  var WATCH = ['nickeySavedRecords', 'nickeyDeletedRecordIds', 'nickeyBuys', 'nickeyCustomers', 'nickeyTrailers'];
  var store = root.localStorage;
  var timer = null;
  var sending = false;
  var again = false;
  var changes = 0;

  function get(k) { try { return store.getItem(k) || ''; } catch (e) { return ''; } }
  function put(k, v) { try { store.setItem(k, v); } catch (e) {} }
  function drop(k) { try { store.removeItem(k); } catch (e) {} }
  function list(k) {
    try { var v = JSON.parse(get(k) || '[]'); return Array.isArray(v) ? v : []; } catch (e) { return []; }
  }

  function goodUrl(u) { return /^https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]+\/exec$/.test(u); }
  function isOn() { return goodUrl(get(URL_KEY)) && !!get(CODE_KEY); }

  function paint(state, text) {
    var doc = root.document;
    var pill = doc && doc.getElementById('ndsyncPill');
    var label = doc && doc.getElementById('ndsyncPillText');
    if (!pill || !label) return;
    pill.className = 'show' + (state ? ' ' + state : '');
    label.textContent = text;
  }
  function paintStatus() {
    if (!isOn()) return;
    if (get(DIRTY_KEY)) paint('error', 'Waiting to send');
    else if (get(SENT_KEY)) paint('signed-in', '✓ Sent to drop box');
  }

  function body(action) {
    var records = root.NickeyPersist ? root.NickeyPersist.loadRecords().records : list('nickeySavedRecords');
    var out = { code: get(CODE_KEY), driver: get('currentDriver'), action: action };
    if (action === 'push') {
      out.data = {
        records: records,
        deletedIds: list('nickeyDeletedRecordIds'),
        buys: list('nickeyBuys'),
        customers: root.ndLoadCustomers ? root.ndLoadCustomers() : list('nickeyCustomers'),
        trailers: list('nickeyTrailers')
      };
    }
    return out;
  }

  /* text/plain keeps the browser from asking permission first, which Apps Script cannot answer. */
  function post(action) {
    return root.fetch(get(URL_KEY), {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(body(action))
    }).then(function (r) {
      if (!r.ok) throw new Error('Drop box said ' + r.status);
      return r.json();
    }).then(function (reply) {
      if (!reply || !reply.ok) throw new Error((reply && reply.error) || 'Drop box did not accept it');
      return reply;
    });
  }

  function send() {
    if (timer) { clearTimeout(timer); timer = null; }
    if (!isOn()) return Promise.resolve(null);
    if (sending) { again = true; return Promise.resolve(null); }
    sending = true;
    var seen = changes;
    paint('syncing', 'Sending...');
    return post('push').then(function (reply) {
      sending = false;
      put(SENT_KEY, new Date().toISOString());
      if (changes === seen) drop(DIRTY_KEY);
      if (reply.rates && root.ndApplyRates) root.ndApplyRates(reply.rates);
      paintStatus();
      if (again) { again = false; return send(); }
      return reply;
    }).catch(function (e) {
      sending = false;
      again = false;
      put(DIRTY_KEY, get(DIRTY_KEY) || new Date().toISOString());
      paint('error', 'Not sent yet, will retry');
      if (root.console) root.console.log('Drop box', e.message);
      return { ok: false, error: e.message };
    });
  }

  function changed() {
    if (!isOn()) return;
    changes++;
    put(DIRTY_KEY, new Date().toISOString());
    if (timer) clearTimeout(timer);
    timer = setTimeout(send, 1500);
  }

  /* Every save in the app goes through setItem (ndsync already wraps it; this wraps that). */
  var earlier = store.setItem;
  store.setItem = function (key, value) {
    earlier.call(store, key, value);
    if (WATCH.indexOf(key) !== -1) changed();
  };

  /* Until the address and code are in, the menu entry says so and looks switched off. */
  function paintItem() {
    var item = root.document && root.document.getElementById('nickeyDropBoxMenuItem');
    if (!item) return;
    var on = isOn();
    item.textContent = on ? '📮 Drop box (on, sends without sign-in)' : '📮 Drop box: NOT SET UP YET';
    item.style.opacity = on ? '1' : '0.5';
  }

  function setUp() {
    if (root.toggleMenu) root.toggleMenu();
    if (!isOn() && !root.confirm('The drop box is not set up yet, so it is not sending anything.\n\n' +
        'Tap OK only if you have the web address and secret code from the computer setup.')) return;
    if (isOn() && !root.confirm('The drop box is on.\n\nOK: change the address or code.\nCancel: leave it as it is.')) {
      send();
      return;
    }
    var url = root.prompt('Paste the drop box web address (it ends in /exec). Leave empty to turn it off.', get(URL_KEY));
    if (url === null) return;
    url = url.trim();
    if (!url) {
      drop(URL_KEY); drop(CODE_KEY); drop(DIRTY_KEY);
      paintItem();
      var signedIn = !!(root.NDSync && root.NDSync.isSignedIn());
      paint(signedIn ? 'signed-in' : '', signedIn ? '✓ Synced' : 'Not signed in');
      root.alert('Drop box is off.');
      return;
    }
    if (!goodUrl(url)) { root.alert('That is not a drop box address. It starts with https://script.google.com and ends in /exec.'); return; }
    var code = root.prompt('Type the secret code.', get(CODE_KEY));
    if (!code || !code.trim()) return;
    var oldUrl = get(URL_KEY), oldCode = get(CODE_KEY);
    put(URL_KEY, url);
    put(CODE_KEY, code.trim());
    post('ping').then(function () {
      paintItem();
      root.alert('Drop box is connected. Your saves now send by themselves.');
      return send();
    }).catch(function (e) {
      if (oldUrl) put(URL_KEY, oldUrl); else drop(URL_KEY);
      if (oldCode) put(CODE_KEY, oldCode); else drop(CODE_KEY);
      paintItem();
      root.alert('Could not connect: ' + e.message);
    });
  }

  function addMenuItem() {
    var menu = root.document.querySelector('#menuOverlay .menu');
    if (!menu || root.document.getElementById('nickeyDropBoxMenuItem')) return;
    var item = root.document.createElement('div');
    item.className = 'menu-item';
    item.id = 'nickeyDropBoxMenuItem';
    item.style.cursor = 'pointer';
    item.addEventListener('click', setUp);
    menu.appendChild(item);
    paintItem();
  }

  root.NickeyDropBox = { isOn: isOn, send: send, setUp: setUp, paintStatus: paintStatus };

  function start() {
    addMenuItem();
    if (isOn()) send();
  }
  if (root.document) {
    root.addEventListener('online', function () { if (get(DIRTY_KEY)) send(); });
    root.document.addEventListener('visibilitychange', function () {
      if (root.document.visibilityState === 'visible') { if (get(DIRTY_KEY)) send(); }
      else if (timer) send();
    });
    if (root.document.readyState === 'loading') root.document.addEventListener('DOMContentLoaded', start);
    else setTimeout(start, 200);
  }
  setInterval(function () { if (get(DIRTY_KEY) && !sending && !timer) send(); }, 60000);
})(typeof window !== 'undefined' ? window : this);

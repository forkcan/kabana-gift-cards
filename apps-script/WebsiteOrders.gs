/**
 * Kabana House gift cards: website orders.
 * Add this as a NEW file next to Code.gs in the sheet's Apps Script project.
 *
 * Setup
 * 1. Project Settings → Script properties → add WEBSITE_SECRET = a long random string
 *    (the same value goes in the website's SHEET_WEBAPP_SECRET).
 * 2. Deploy → New deployment → Web app. Execute as: Me. Who has access: Anyone.
 *    Copy the /exec URL into the website's SHEET_WEBAPP_URL.
 *    If Code.gs already has a doPost(), rename this one and call it from there.
 *
 * It creates an "Orders" tab on first use. On a paid order it takes the first Unsold
 * row on the Cards tab, marks it Sold exactly like the counter does, and writes a Log row.
 */

var ORDERS_SHEET = 'Orders';
var ORDER_HEADERS = ['Order ID', 'Created', 'Status', 'Amount (PKR)', 'For someone else', 'Recipient',
  'Recipient WhatsApp', 'Message', 'Buyer', 'Buyer WhatsApp', 'Buyer email', 'Code', 'Expires', 'Payment ref'];
var ORDER_KEYS = ['id', 'createdAt', 'status', 'amount', 'forSomeoneElse', 'recipientName',
  'recipientWhatsapp', 'message', 'buyerName', 'buyerWhatsapp', 'buyerEmail', 'code', 'expires', 'paymentRef'];

function doPost(e) {
  var out;
  try {
    var req = JSON.parse(e.postData.contents);
    var secret = PropertiesService.getScriptProperties().getProperty('WEBSITE_SECRET');
    if (!secret || req.secret !== secret) throw new Error('unauthorised');
    if (req.action === 'createOrder') out = { ok: true, order: createOrder_(req.order) };
    else if (req.action === 'getOrder') out = { ok: true, order: getOrder_(req.id) };
    else if (req.action === 'activateOrder') out = { ok: true, order: activateOrder_(req.id, req.paymentRef) };
    else if (req.action === 'setStatus') out = { ok: true, order: setStatus_(req.id, req.status) };
    else throw new Error('unknown action');
  } catch (err) {
    out = { ok: false, error: String(err.message || err) };
  }
  return ContentService.createTextOutput(JSON.stringify(out)).setMimeType(ContentService.MimeType.JSON);
}

function ordersSheet_() {
  var ss = SpreadsheetApp.getActive();
  var sh = ss.getSheetByName(ORDERS_SHEET);
  if (!sh) {
    sh = ss.insertSheet(ORDERS_SHEET);
    sh.appendRow(ORDER_HEADERS);
    sh.setFrozenRows(1);
    sh.getRange('G:G').setNumberFormat('@');
    sh.getRange('J:J').setNumberFormat('@');
  }
  return sh;
}

function findOrderRow_(id) {
  var sh = ordersSheet_();
  var ids = sh.getRange(1, 1, sh.getLastRow(), 1).getValues();
  for (var i = 1; i < ids.length; i++) if (ids[i][0] === id) return i + 1;
  throw new Error('Order not found');
}

function readOrder_(row) {
  var v = ordersSheet_().getRange(row, 1, 1, ORDER_KEYS.length).getValues()[0];
  var o = {};
  ORDER_KEYS.forEach(function (k, i) { o[k] = v[i] instanceof Date ? v[i].toISOString() : v[i]; });
  o.amount = Number(o.amount);
  o.forSomeoneElse = o.forSomeoneElse === true || o.forSomeoneElse === 'TRUE';
  o.recipientWhatsapp = String(o.recipientWhatsapp);
  o.buyerWhatsapp = String(o.buyerWhatsapp);
  return o;
}

function createOrder_(o) {
  var sh = ordersSheet_();
  var row = ORDER_KEYS.map(function (k) {
    if (k === 'createdAt') return new Date();
    if (k === 'status') return 'awaiting_payment';
    return o[k] === undefined ? '' : o[k];
  });
  sh.appendRow(row);
  return readOrder_(sh.getLastRow());
}

function getOrder_(id) { return readOrder_(findOrderRow_(id)); }

function setStatus_(id, status) {
  var row = findOrderRow_(id);
  ordersSheet_().getRange(row, 3).setValue(status);
  return readOrder_(row);
}

function activateOrder_(id, paymentRef) {
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var orow = findOrderRow_(id);
    var order = readOrder_(orow);
    if (order.code) return order; // already activated: never hand out a second code

    var ss = SpreadsheetApp.getActive();
    var cards = ss.getSheetByName('Cards');
    var data = cards.getDataRange().getValues();
    var h = data[0];
    var col = function (name) {
      var i = h.indexOf(name);
      if (i < 0) throw new Error('Cards tab is missing column ' + name);
      return i;
    };
    var cCode = col('Code'), cValue = col('Value (PKR)'), cStatus = col('Status'), cSold = col('Sold on'),
      cRecipient = col('Recipient'), cExpires = col('Expires'), cUsed = col('Used (PKR)'),
      cBalance = col('Balance (PKR)'), cNotes = col('Notes');

    var r = -1;
    for (var i = 1; i < data.length; i++) {
      if (String(data[i][cStatus]).trim() === 'Unsold' && data[i][cCode]) { r = i; break; }
    }
    if (r < 0) throw new Error('No unsold codes left');

    var now = new Date();
    var expires = new Date(now);
    expires.setMonth(expires.getMonth() + validityMonths_());
    var rowNum = r + 1;
    var set = function (c, v) { cards.getRange(rowNum, c + 1).setValue(v); };
    set(cValue, order.amount);
    set(cStatus, 'Sold');
    set(cSold, now);
    set(cRecipient, order.recipientName);
    set(cExpires, expires);
    set(cUsed, 0);
    set(cBalance, order.amount);
    set(cNotes, 'Website order ' + id);

    var code = data[r][cCode];
    var log = ss.getSheetByName('Log');
    if (log) log.appendRow([now, code, 'Sold', order.amount, 'Website', 'Order ' + id + ' · ' + paymentRef]);

    var osh = ordersSheet_();
    osh.getRange(orow, 3).setValue('paid');
    osh.getRange(orow, 12).setValue(code);
    osh.getRange(orow, 13).setValue(expires);
    osh.getRange(orow, 14).setValue(paymentRef);
    SpreadsheetApp.flush();
    return readOrder_(orow);
  } finally {
    lock.releaseLock();
  }
}

function validityMonths_() {
  var s = SpreadsheetApp.getActive().getSheetByName('Settings');
  if (!s) return 12;
  var v = s.getDataRange().getValues();
  for (var i = 0; i < v.length; i++) if (v[i][0] === 'Card validity (months)') return Number(v[i][1]) || 12;
  return 12;
}

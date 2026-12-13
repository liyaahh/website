/* =====================================================================
   Plushies Paradise: order receiver (Google Apps Script)

   This runs inside YOUR Google account, attached to a Google Sheet.
   Every order placed on the website is added as a new row in the sheet,
   and you get an email about it.

   Setup steps are in ORDER-SETUP.md (in the website folder).
   ===================================================================== */

/* ---------- Settings: change these ---------- */

// Where new-order alerts go. Leave '' to send them to the Google account that owns this script.
const SHOP_EMAIL = '';

// Send the customer a "we got your order" email when they gave an email address.
const SEND_CUSTOMER_EMAIL = true;

const SHOP_NAME = 'Plushies Paradise';

// Must match SHIPPING_OPTIONS in products.js: used to double-check the shipping fee on each order.
const SHIPPING_FEES = { standard: 120, express: 250 };

const SHEET_NAME = 'Orders';

/* ---------- Nothing below needs changing ---------- */

const HEADERS = [
  'Order #', 'Placed at', 'Status', 'Name', 'Mobile', 'Email', 'Address',
  'Delivery', 'Payment', 'Items', 'Subtotal', 'Shipping', 'Total', 'Notes', 'Check'
];

// The website sends orders here
function doPost(e) {
  try {
    const order = JSON.parse((e && e.postData && e.postData.contents) || '{}');

    // bots fill in the hidden "website" field; real shoppers never see it
    if (order.website) return reply({ ok: true, number: 'PP-0' });

    const problem = validate(order);
    if (problem) return reply({ ok: false, error: problem });

    const check = checkTotals(order);
    const number = /^PP-\d{6}-\d{4}$/.test(order.number) ? order.number : makeOrderNumber();

    const lock = LockService.getScriptLock();
    lock.waitLock(20000);
    try {
      const sheet = getSheet();
      sheet.appendRow([
        number,
        new Date(),
        'New',
        order.customer.name,
        order.customer.phone,
        order.customer.email || '',
        formatAddress(order.address),
        order.shipping.name,
        order.payment.name,
        formatItems(order.items),
        order.subtotal,
        order.shipping.fee,
        order.total,
        order.notes || '',
        check
      ].map(safeCell));
    } finally {
      lock.releaseLock();
    }

    sendShopEmail(number, order, check);
    if (SEND_CUSTOMER_EMAIL && order.customer.email) sendCustomerEmail(number, order);

    return reply({ ok: true, number: number });
  } catch (err) {
    console.error(err);
    return reply({ ok: false, error: 'Server error' });
  }
}

// Opening the web app link in a browser just shows that it's running
function doGet() {
  return reply({ ok: true, message: SHOP_NAME + ' order receiver is running' });
}

/* ---------- Checks ---------- */
function validate(o) {
  if (!o || typeof o !== 'object') return 'No order';
  const c = o.customer || {}, a = o.address || {};
  const required = [c.name, c.phone, a.street, a.barangay, a.city, a.province, a.zip];
  if (required.some(function(v) { return typeof v !== 'string' || !v.trim(); })) return 'Missing details';
  if (!/^(09\d{9}|\+639\d{9})$/.test(String(c.phone).replace(/[\s-]/g, ''))) return 'Bad mobile number';
  if (c.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c.email)) return 'Bad email';
  if (!/^\d{4}$/.test(a.zip)) return 'Bad ZIP code';
  if (!Array.isArray(o.items) || o.items.length === 0 || o.items.length > 50) return 'No items';
  const badItem = o.items.some(function(i) {
    return !i || typeof i.name !== 'string' || !isWholeNumber(i.qty) || i.qty < 1 || i.qty > 99 ||
      typeof i.price !== 'number' || i.price < 0;
  });
  if (badItem) return 'Bad item';
  if (!o.shipping || !(o.shipping.id in SHIPPING_FEES)) return 'Bad delivery method';
  if (!o.payment || typeof o.payment.name !== 'string') return 'Bad payment method';
  const tooLong = JSON.stringify(o).length > 20000;
  return tooLong ? 'Order too large' : '';
}

function isWholeNumber(n) {
  return typeof n === 'number' && Math.floor(n) === n;
}

// Re-does the maths so a tampered or broken order stands out in the sheet.
// Item prices come from the shopper's browser: compare them with your price list before accepting payment.
function checkTotals(o) {
  const subtotal = o.items.reduce(function(sum, i) { return sum + i.price * i.qty; }, 0);
  const fee = SHIPPING_FEES[o.shipping.id];
  const issues = [];
  if (Math.abs(subtotal - o.subtotal) > 0.01) issues.push('subtotal should be ' + subtotal);
  if (Math.abs(fee - o.shipping.fee) > 0.01) issues.push('shipping should be ' + fee);
  if (Math.abs(subtotal + fee - o.total) > 0.01) issues.push('total should be ' + (subtotal + fee));
  // use the recalculated numbers in the sheet and emails
  o.subtotal = subtotal;
  o.shipping.fee = fee;
  o.total = subtotal + fee;
  return issues.length ? '⚠ ' + issues.join('; ') : 'OK';
}

/* ---------- Sheet ---------- */
function getSheet() {
  const book = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = book.getSheetByName(SHEET_NAME);
  if (!sheet) sheet = book.insertSheet(SHEET_NAME);
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(HEADERS);
    sheet.getRange(1, 1, 1, HEADERS.length).setFontWeight('bold').setBackground('#fadfe9');
    sheet.setFrozenRows(1);
  }
  return sheet;
}

// Stops typed text like "=SUM(...)" or "+63..." being treated as a formula by Google Sheets
function safeCell(v) {
  if (typeof v !== 'string') return v;
  v = v.slice(0, 2000);
  return /^[=+\-@\t\r]/.test(v) ? "'" + v : v;
}

function formatAddress(a) {
  return [a.street, a.barangay, a.city, a.province, a.zip].map(function(s) { return String(s).trim(); }).join(', ');
}

function formatItems(items) {
  return items.map(function(i) { return i.qty + ' × ' + i.name + ' @ ' + peso(i.price); }).join('\n');
}

function peso(n) {
  return '₱' + Number(n).toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function makeOrderNumber() {
  const d = Utilities.formatDate(new Date(), 'Asia/Manila', 'yyMMdd');
  return 'PP-' + d + '-' + Math.floor(1000 + Math.random() * 9000);
}

/* ---------- Emails ---------- */
function orderSummaryText(number, o) {
  return [
    'Order: ' + number,
    '',
    formatItems(o.items),
    '',
    'Subtotal: ' + peso(o.subtotal),
    'Shipping (' + o.shipping.name + '): ' + peso(o.shipping.fee),
    'Total: ' + peso(o.total),
    'Payment: ' + o.payment.name
  ].join('\n');
}

function sendShopEmail(number, o, check) {
  const to = SHOP_EMAIL || Session.getEffectiveUser().getEmail();
  const body = [
    'New order on ' + SHOP_NAME + '!',
    '',
    orderSummaryText(number, o),
    'Check: ' + check,
    '',
    'Customer: ' + o.customer.name,
    'Mobile: ' + o.customer.phone,
    'Email: ' + (o.customer.email || '(none)'),
    'Address: ' + formatAddress(o.address),
    'Notes: ' + (o.notes || '(none)'),
    '',
    'All orders: ' + SpreadsheetApp.getActiveSpreadsheet().getUrl()
  ].join('\n');
  MailApp.sendEmail({
    to: to,
    subject: '🧸 New order ' + number + ' (' + peso(o.total) + ')',
    body: body,
    replyTo: o.customer.email || undefined
  });
}

function sendCustomerEmail(number, o) {
  const firstName = o.customer.name.trim().split(/\s+/)[0];
  const body = [
    'Hi ' + firstName + '!',
    '',
    'Thank you for ordering from ' + SHOP_NAME + ' ♡ We got your order and will message you',
    'at ' + o.customer.phone + ' to confirm it' + (o.payment.id === 'cod' ? '.' : ' and send our ' + o.payment.name + ' payment details.'),
    '',
    orderSummaryText(number, o),
    '',
    'Delivering to: ' + formatAddress(o.address),
    '',
    'Questions? Just reply to this email.',
    '',
    '— ' + SHOP_NAME
  ].join('\n');
  MailApp.sendEmail({
    to: o.customer.email,
    subject: 'We got your order ' + number + ' ♡',
    body: body,
    name: SHOP_NAME,
    replyTo: SHOP_EMAIL || undefined
  });
}

function reply(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

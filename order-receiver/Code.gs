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

// Must match FREE_DELIVERY in products.js (use null if free delivery is turned off there).
const FREE_DELIVERY = { minSubtotal: 1500, options: ['standard'] };

// Must match PROMO_CODES in products.js: used to double-check discounts on each order.
const PROMO_CODES = [
  { code: 'LAUNCH10', type: 'percent',  value: 10,  maxDiscount: 500, expires: '2027-01-31' },
  { code: 'HELLO100', type: 'amount',   value: 100, minSubtotal: 1000 },
  { code: 'FREESHIP', type: 'freeship',             minSubtotal: 1500 }
];

const SHEET_NAME = 'Orders';

/* ---------- Nothing below needs changing ---------- */

const HEADERS = [
  'Order #', 'Placed at', 'Status', 'Name', 'Mobile', 'Email', 'Address',
  'Delivery', 'Payment', 'Items', 'Subtotal', 'Shipping', 'Promo', 'Discount', 'Total', 'Notes', 'Check'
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
        order.promo ? order.promo.code : '',
        order.discount,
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
  if (o.promo && (typeof o.promo.code !== 'string' || o.promo.code.length > 30)) return 'Bad promo code';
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
  const freeDelivery = FREE_DELIVERY && FREE_DELIVERY.options.indexOf(o.shipping.id) !== -1 && subtotal >= FREE_DELIVERY.minSubtotal;
  const fee = freeDelivery ? 0 : SHIPPING_FEES[o.shipping.id];
  const issues = [];
  let discount = 0;
  if (o.promo) {
    const promo = promoValue(o.promo.code, subtotal, fee);
    if (promo.problem) issues.push('promo ' + o.promo.code + ' ' + promo.problem);
    discount = promo.discount;
    o.promo.code = String(o.promo.code).toUpperCase();
  }
  const sentDiscount = typeof o.discount === 'number' ? o.discount : 0;
  if (Math.abs(subtotal - o.subtotal) > 0.01) issues.push('subtotal should be ' + subtotal);
  if (Math.abs(fee - o.shipping.fee) > 0.01) issues.push('shipping should be ' + fee);
  if (Math.abs(discount - sentDiscount) > 0.01) issues.push('discount should be ' + discount);
  if (Math.abs(subtotal - discount + fee - o.total) > 0.01) issues.push('total should be ' + (subtotal - discount + fee));
  // use the recalculated numbers in the sheet and emails
  o.subtotal = subtotal;
  o.shipping.fee = fee;
  o.discount = discount;
  o.total = subtotal - discount + fee;
  return issues.length ? '⚠ ' + issues.join('; ') : 'OK';
}

// Same rules as checkPromo() in products.js. Returns { discount, problem }.
function promoValue(code, subtotal, fee) {
  const typed = String(code || '').trim().toUpperCase();
  const promo = PROMO_CODES.filter(function(p) { return p.code.toUpperCase() === typed; })[0];
  if (!promo) return { discount: 0, problem: 'is not a code in Code.gs' };
  const today = Utilities.formatDate(new Date(), 'Asia/Manila', 'yyyy-MM-dd');
  if (promo.starts && today < promo.starts) return { discount: 0, problem: 'has not started' };
  if (promo.expires && today > promo.expires) return { discount: 0, problem: 'has expired' };
  if (promo.minSubtotal && subtotal < promo.minSubtotal) return { discount: 0, problem: 'needs ' + peso(promo.minSubtotal) + ' of plushies' };
  let discount = 0;
  if (promo.type === 'percent') {
    discount = Math.round(subtotal * promo.value / 100);
    if (promo.maxDiscount) discount = Math.min(discount, promo.maxDiscount);
  } else if (promo.type === 'amount') {
    discount = Math.min(promo.value, subtotal);
  } else if (promo.type === 'freeship') {
    discount = fee;
  }
  return { discount: discount, problem: '' };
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
    o.discount ? 'Promo (' + o.promo.code + '): -' + peso(o.discount) : null,
    'Total: ' + peso(o.total),
    'Payment: ' + o.payment.name
  ].filter(function(line) { return line !== null; }).join('\n');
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

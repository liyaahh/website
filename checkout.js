/* ---------- Checkout page (checkout.html) ---------- */
document.title = 'Checkout | Plushies Paradise -`♡´-';

const form = document.getElementById('checkout-form');
const layout = document.getElementById('checkout-layout');
const emptyBox = document.getElementById('checkout-empty');
let orderPlaced = false;

/* ---------- Delivery and payment choices (from products.js) ---------- */
function buildChoices(containerId, name, options, describe) {
    const box = document.getElementById(containerId);
    options.forEach(function(opt, i) {
        const label = document.createElement('label');
        label.className = 'choice';

        const input = document.createElement('input');
        input.type = 'radio';
        input.name = name;
        input.value = opt.id;
        input.checked = i === 0;

        const text = document.createElement('span');
        text.className = 'choice-text';
        const title = document.createElement('strong');
        title.textContent = opt.name;
        const detail = document.createElement('small');
        detail.textContent = opt.detail;
        text.appendChild(title);
        text.appendChild(detail);

        label.appendChild(input);
        label.appendChild(text);

        const extra = describe(opt);
        if (extra) {
            const side = document.createElement('span');
            side.className = 'choice-extra';
            side.textContent = extra;
            label.appendChild(side);
        }
        box.appendChild(label);
    });
}

buildChoices('shipping-options', 'shipping', SHIPPING_OPTIONS, function(opt) {
    return opt.fee === 0 ? 'Free' : money(opt.fee);
});

// show "Free" (with the usual price crossed out) on options that free delivery covers right now
function updateDeliveryPrices(subtotal) {
    form.querySelectorAll('input[name="shipping"]').forEach(function(input) {
        const opt = SHIPPING_OPTIONS.find(function(o) { return o.id === input.value; });
        const side = input.closest('.choice').querySelector('.choice-extra');
        if (!opt || !side) return;
        const fee = deliveryFee(opt, subtotal);
        side.innerHTML = '';
        if (fee === 0 && opt.fee > 0) {
            const was = document.createElement('s');
            was.textContent = money(opt.fee);
            side.appendChild(was);
            side.appendChild(document.createTextNode(' Free'));
        } else {
            side.textContent = fee === 0 ? 'Free' : money(fee);
        }
    });
}
buildChoices('payment-options', 'payment', PAYMENT_METHODS, function() { return ''; });

function selectedOption(name, list) {
    const checked = form.querySelector('input[name="' + name + '"]:checked');
    return list.find(function(o) { return checked && o.id === checked.value; }) || list[0];
}

form.addEventListener('change', function(e) {
    if (e.target.name === 'shipping') renderSummary();
});

/* ---------- Order summary ---------- */
function renderSummary() {
    if (orderPlaced) return; // keep the thank-you note showing
    const lines = cartLines();
    const isEmpty = lines.length === 0;
    const needsLogin = !isEmpty && !Auth.current();
    layout.hidden = isEmpty || needsLogin;
    emptyBox.hidden = !isEmpty;
    document.getElementById('checkout-login').hidden = !needsLogin;
    if (isEmpty || needsLogin) return;

    const list = document.getElementById('summary-items');
    list.innerHTML = '';
    lines.forEach(function(line) {
        const row = document.createElement('div');
        row.className = 'summary-item';

        const img = document.createElement('img');
        img.src = line.item.img;
        img.alt = '';

        const info = document.createElement('div');
        info.className = 'summary-item-info';
        const name = document.createElement('span');
        name.className = 'cart-name';
        name.textContent = line.item.name;
        const qty = document.createElement('span');
        qty.className = 'cart-unit-price';
        qty.textContent = line.price === null
            ? 'Price unavailable'
            : line.item.qty + ' × ' + money(line.price);
        info.appendChild(name);
        info.appendChild(qty);

        const total = document.createElement('span');
        total.className = 'summary-item-total';
        total.textContent = line.total === null ? '—' : money(line.total);

        row.appendChild(img);
        row.appendChild(info);
        row.appendChild(total);
        list.appendChild(row);
    });

    const shipping = selectedOption('shipping', SHIPPING_OPTIONS);
    const subtotal = cartSubtotal();
    document.getElementById('summary-subtotal').textContent = money(subtotal);
    document.getElementById('summary-shipping-label').textContent = 'Shipping (' + shipping.name + ')';
    const fee = deliveryFee(shipping, subtotal);
    document.getElementById('summary-shipping').textContent = fee === 0 ? 'Free' : money(fee);
    updateDeliveryPrices(subtotal);
    renderFreeDeliveryBar(document.getElementById('checkout-free-bar'), subtotal);
    const promo = renderPromo(subtotal, fee);
    document.getElementById('summary-total').textContent = money(subtotal - promo.discount + fee);

    const problem = cartProblem();
    const blocked = !!problem;
    const warning = document.getElementById('summary-warning');
    warning.hidden = !blocked;
    warning.textContent = blocked ? problem + ' (✎ Edit cart above).' : '';
    document.getElementById('place-order').disabled = blocked;
}

/* ---------- Promo code ---------- */
// the applied code is remembered, so it survives a page reload or a trip back to the shop
let promoCode = localStorage.getItem('plushies-promo') || '';

// Shows the promo box and the discount line; returns what the code is worth right now.
// A code that stops qualifying (e.g. a plushie is removed) stays applied but gives no discount until it does again.
function renderPromo(subtotal, shippingFee) {
    const entry = document.getElementById('promo-entry');
    const applied = document.getElementById('promo-applied');
    const line = document.getElementById('summary-discount-line');
    const message = document.getElementById('promo-message');
    if (!promoCode) {
        entry.hidden = false;
        applied.hidden = true;
        line.hidden = true;
        return { ok: false, discount: 0 };
    }
    const result = checkPromo(promoCode, subtotal, shippingFee);
    entry.hidden = true;
    applied.hidden = false;
    document.getElementById('promo-code').textContent = result.promo ? result.promo.code : promoCode;
    document.getElementById('promo-label').textContent = result.promo && result.promo.label ? result.promo.label : '';
    message.textContent = result.ok
        ? (result.discount > 0 ? 'You save ' + money(result.discount) + ' ♡'
           : result.promo.type === 'freeship' ? 'Your delivery is already free ♡' : '')
        : result.message;
    message.classList.toggle('promo-problem', !result.ok);
    line.hidden = !result.ok || result.discount <= 0;
    document.getElementById('summary-discount-label').textContent = 'Promo (' + (result.promo ? result.promo.code : '') + ')';
    document.getElementById('summary-discount').textContent = '−' + money(result.discount);
    return result.ok ? result : { ok: false, discount: 0 };
}

function applyPromo() {
    const input = document.getElementById('promo-input');
    const typed = input.value.trim();
    const message = document.getElementById('promo-message');
    if (!typed) {
        message.textContent = 'Type a promo code first ♡';
        message.classList.add('promo-problem');
        input.focus();
        return;
    }
    const result = checkPromo(typed, cartSubtotal(), deliveryFee(selectedOption('shipping', SHIPPING_OPTIONS), cartSubtotal()));
    // unknown or expired codes are not applied; codes that just need a bigger order are, with a hint
    if (!result.ok && result.reason !== 'minimum') {
        message.textContent = result.message;
        message.classList.add('promo-problem');
        input.select();
        return;
    }
    promoCode = result.promo.code;
    localStorage.setItem('plushies-promo', promoCode);
    input.value = '';
    renderSummary();
    showToast(result.ok ? 'Promo code applied ♡' : 'Promo code saved: ' + result.message);
}

function removePromo() {
    promoCode = '';
    localStorage.removeItem('plushies-promo');
    const message = document.getElementById('promo-message');
    message.textContent = '';
    message.classList.remove('promo-problem');
    renderSummary();
    document.getElementById('promo-input').focus();
}

document.getElementById('promo-apply').addEventListener('click', applyPromo);
document.getElementById('promo-remove').addEventListener('click', removePromo);
document.getElementById('promo-input').addEventListener('keydown', function(e) {
    // Enter applies the code instead of submitting the whole order form
    if (e.key === 'Enter') { e.preventDefault(); applyPromo(); }
});

// keep the summary in step if the cart is changed from the cart pop-up on this page
document.addEventListener('cartchange', renderSummary);

/* ---------- Form checks ---------- */
const CHECKS = {
    name:     function(v) { return v.length >= 2 ? '' : 'Please enter your full name.'; },
    phone:    function(v) {
        const digits = v.replace(/[\s-]/g, '');
        return /^(09\d{9}|\+639\d{9})$/.test(digits) ? '' : 'Enter a mobile number like 0917 123 4567.';
    },
    email:    function(v) { return !v || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? '' : 'That email doesn’t look right.'; },
    street:   function(v) { return v ? '' : 'Please enter your house/unit no. and street.'; },
    barangay: function(v) { return v ? '' : 'Please enter your barangay.'; },
    city:     function(v) { return v ? '' : 'Please enter your city or municipality.'; },
    province: function(v) { return v ? '' : 'Please enter your province.'; },
    zip:      function(v) { return /^\d{4}$/.test(v) ? '' : 'ZIP codes have 4 digits.'; }
};

function checkField(input) {
    const check = CHECKS[input.name];
    if (!check) return true;
    const message = check(input.value.trim());
    const field = input.closest('.field');
    field.classList.toggle('invalid', !!message);
    field.querySelector('.field-error').textContent = message;
    return !message;
}

// re-check a field once the customer has fixed it
form.addEventListener('input', function(e) {
    if (e.target.closest('.field.invalid')) checkField(e.target);
});
form.addEventListener('focusout', function(e) {
    if (CHECKS[e.target.name] && e.target.value) checkField(e.target);
});

/* ---------- Place order ---------- */
function makeOrderNumber() {
    const d = new Date();
    const date = d.getFullYear().toString().slice(2) + String(d.getMonth() + 1).padStart(2, '0') + String(d.getDate()).padStart(2, '0');
    return 'PP-' + date + '-' + Math.floor(1000 + Math.random() * 9000);
}

// Sends the order to the Google Sheet receiver (see ORDER-SETUP.md).
// text/plain keeps it a "simple" request, which Google Apps Script accepts from any website.
async function sendOrder(order) {
    const controller = new AbortController();
    const timer = setTimeout(function() { controller.abort(); }, 20000);
    try {
        const res = await fetch(ORDER_ENDPOINT, {
            method: 'POST',
            headers: { 'Content-Type': 'text/plain;charset=utf-8' },
            body: JSON.stringify(order),
            signal: controller.signal
        });
        const result = await res.json();
        return result && result.ok ? result : null;
    } catch (err) {
        return null;
    } finally {
        clearTimeout(timer);
    }
}

// the same number is reused if the shopper has to press Place Order again,
// so a retry after a slow connection shows up as the same order in your sheet
let orderNumber = null;

form.addEventListener('submit', async function(e) {
    e.preventDefault();
    if (cart.length === 0 || cartProblem()) return;
    const user = Auth.current();
    if (!user) { renderSummary(); return; } // logged out in another tab

    const inputs = Array.from(form.querySelectorAll('input[name], textarea[name]')).filter(function(i) { return CHECKS[i.name]; });
    const results = inputs.map(checkField);
    if (results.includes(false)) {
        const firstBad = form.querySelector('.field.invalid input');
        firstBad.focus();
        firstBad.scrollIntoView({ block: 'center', behavior: 'smooth' });
        showToast('Please check the highlighted fields ♡');
        return;
    }

    const data = Object.fromEntries(new FormData(form).entries());
    const shipping = selectedOption('shipping', SHIPPING_OPTIONS);
    const payment = selectedOption('payment', PAYMENT_METHODS);
    const subtotal = cartSubtotal();
    const fee = deliveryFee(shipping, subtotal);
    const promo = promoCode ? checkPromo(promoCode, subtotal, fee) : { ok: false, discount: 0 };

    const order = {
        number: orderNumber || (orderNumber = makeOrderNumber()),
        account: user.email,               // which account placed it
        wantsUpdates: user.updates,        // the shopper asked for order updates (My account page)
        website: form.elements.website.value, // hidden spam trap, real shoppers leave it empty
        placedAt: new Date().toISOString(),
        customer: { name: data.name.trim(), phone: data.phone.trim(), email: (data.email || '').trim() },
        address: {
            street: data.street.trim(), barangay: data.barangay.trim(), city: data.city.trim(),
            province: data.province.trim(), zip: data.zip.trim()
        },
        shipping: { id: shipping.id, name: shipping.name, fee: fee },
        payment: { id: payment.id, name: payment.name },
        notes: (data.notes || '').trim(),
        items: cartLines().map(function(line) {
            return { name: line.item.name, img: line.item.img, qty: line.item.qty, price: line.price, total: line.total };
        }),
        subtotal: subtotal,
        promo: promo.ok ? { code: promo.promo.code, discount: promo.discount } : null,
        discount: promo.ok ? promo.discount : 0,
        total: subtotal - (promo.ok ? promo.discount : 0) + fee
    };

    const placeBtn = document.getElementById('place-order');
    placeBtn.disabled = true;
    placeBtn.textContent = 'Placing order…';

    let sent = false;
    if (ORDER_ENDPOINT) {
        const result = await sendOrder(order);
        if (!result) {
            // keep the cart and the form so nothing is lost
            placeBtn.disabled = false;
            placeBtn.textContent = 'Place Order ♡';
            showToast('Couldn’t place your order, please try again ♡');
            const warning = document.getElementById('summary-warning');
            warning.hidden = false;
            warning.textContent = 'Your order didn\u2019t go through. Check your connection and try again, or message us at the contact details below.';
            return;
        }
        sent = true;
        order.number = result.number || order.number;
    }
    delete order.website;

    // keep a copy in this browser (order history / confirmation page later)
    const orders = loadList('plushies-orders');
    orders.push(order);
    localStorage.setItem('plushies-orders', JSON.stringify(orders));

    // remember contact + address on the account for next time (or forget them if the box was unticked)
    Auth.update({ details: document.getElementById('remember-details').checked
        ? Object.assign({}, order.customer, order.address) : null });

    // empty the cart; a used promo code is cleared too
    if (order.promo) localStorage.removeItem('plushies-promo');
    promoCode = '';
    cart = [];
    saveState();
    updateHeaderButtons(true, false);

    // confirmation pop-up
    document.getElementById('order-number').textContent = order.number;
    document.getElementById('order-message').textContent =
        'Thank you, ' + order.customer.name.split(' ')[0] + '! Your total is ' + money(order.total) +
        ' (' + payment.name + '). ' + payment.detail + '.';
    const testNote = document.getElementById('order-test-note');
    if (!sent) {
        testNote.hidden = false;
        testNote.textContent = 'Test mode: this order was saved on this device only and was not sent to the shop yet.';
    }
    orderPlaced = true;
    layout.hidden = true;
    document.getElementById('checkout-done-text').textContent =
        'Your order number is ' + order.number + '. Keep it in case you need to contact us.';
    document.getElementById('checkout-done').hidden = false;
    document.querySelector('.category-banner h2').textContent = 'Order placed 𐙚';
    document.querySelector('.category-banner .explore-subtitle i').textContent = 'We\u2019ll be in touch soon!';
    showOverlay('order-overlay');
});

/* ---------- Fill the form in from the account ---------- */
const DETAIL_FIELDS = ['name', 'phone', 'email', 'street', 'barangay', 'city', 'province', 'zip'];
function fillFromAccount() {
    const user = Auth.current();
    if (!user) return;
    // saved details first, then the account's own name and email
    const saved = Object.assign({ name: user.name, email: user.email }, user.details || {});
    DETAIL_FIELDS.forEach(function(name) {
        const input = form.elements[name];
        if (input && !input.value && saved[name]) input.value = saved[name];
    });
    const note = document.getElementById('signed-in-as');
    note.hidden = false;
    note.textContent = '';
    note.appendChild(document.createTextNode('Ordering as '));
    const b = document.createElement('strong');
    b.textContent = user.email;
    note.appendChild(b);
    note.appendChild(document.createTextNode(' · '));
    const other = document.createElement('a');
    other.href = 'account.html?next=checkout.html';
    other.textContent = 'Not you?';
    other.addEventListener('click', function() { Auth.logOut(); });
    note.appendChild(other);
}
fillFromAccount();
document.addEventListener('authchange', function() { fillFromAccount(); renderSummary(); });

/* ---------- Start ---------- */
renderSummary();

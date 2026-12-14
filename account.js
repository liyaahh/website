/* ---------- My account page (account.html) ----------
   Logged out: log in / sign up forms. Logged in: profile (photo, name, order updates),
   the account's orders, saved contact + address, and favorites.
   Accounts come from auth.js. */

const params = new URLSearchParams(location.search);
// where to go after logging in, e.g. account.html?next=checkout.html (same-site pages only)
const nextPage = /^[a-z]+\.html$/.test(params.get('next') || '') ? params.get('next') : null;

function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
}

function savedDetails() {
    const user = Auth.current();
    return user ? user.details : null;
}

function formatDate(iso) {
    const d = new Date(iso);
    if (isNaN(d)) return '';
    return d.toLocaleDateString('en-PH', { year: 'numeric', month: 'long', day: 'numeric' }) +
        ', ' + d.toLocaleTimeString('en-PH', { hour: 'numeric', minute: '2-digit' });
}

function joinAddress(a) {
    return [a.street, a.barangay, a.city, a.province, a.zip].filter(Boolean).join(', ');
}

/* ---------- My orders ---------- */
function summaryLine(label, value, extraClass) {
    const row = el('div', 'summary-line' + (extraClass ? ' ' + extraClass : ''));
    row.appendChild(el('span', '', label));
    row.appendChild(el('span', '', value));
    return row;
}

function buildOrderCard(order) {
    const card = el('article', 'info-card order-card');

    const top = el('div', 'order-top');
    const id = el('div', 'order-id');
    id.appendChild(el('strong', '', order.number || 'Order'));
    id.appendChild(el('small', '', formatDate(order.placedAt)));
    top.appendChild(id);
    top.appendChild(el('span', 'order-status', 'Placed ✓'));
    card.appendChild(top);

    const items = el('ul', 'order-items');
    (order.items || []).forEach(function(item) {
        const li = el('li', 'order-item');
        li.appendChild(linkToProduct(item.name, makeImg(item.img)));
        const info = el('div', 'order-item-info');
        info.appendChild(linkToProduct(item.name, el('span', 'order-item-name', item.name)));
        info.appendChild(el('small', '', item.qty + ' × ' + money(item.price)));
        li.appendChild(info);
        li.appendChild(el('span', 'order-item-total', money(item.total)));
        items.appendChild(li);
    });
    card.appendChild(items);

    card.appendChild(summaryLine('Subtotal', money(order.subtotal)));
    if (order.shipping) {
        card.appendChild(summaryLine('Shipping (' + order.shipping.name + ')', order.shipping.fee === 0 ? 'Free' : money(order.shipping.fee)));
    }
    if (order.discount) {
        card.appendChild(summaryLine('Promo (' + (order.promo ? order.promo.code : '') + ')', '−' + money(order.discount), 'summary-discount'));
    }
    card.appendChild(summaryLine('Total', money(order.total), 'summary-total'));

    const meta = el('p', 'order-meta');
    meta.textContent = 'Payment: ' + (order.payment ? order.payment.name : '') +
        (order.address ? ' · Delivering to ' + joinAddress(order.address) : '');
    card.appendChild(meta);

    // put the same plushies back in the cart (stock limits still apply)
    const again = el('button', 'icon-btn modal-add-btn order-again', '🛒 Buy again');
    again.type = 'button';
    again.addEventListener('click', function() {
        let added = 0;
        (order.items || []).forEach(function(item) {
            if (!findProduct(item.name, item.img)) return;          // no longer sold
            if (isSoldOut(item.name, item.img)) return;
            const before = cartCount();
            addToCart(item.name, item.img, item.qty);
            if (cartCount() > before) added++;
        });
        if (added) {
            openCart();
        } else {
            showToast('Sorry, these plushies aren’t available right now ♡');
        }
    });
    card.appendChild(again);
    return card;
}

function renderOrders() {
    const box = document.getElementById('order-list');
    box.innerHTML = '';
    const user = Auth.current();
    const all = loadList('plushies-orders');
    const orders = all.filter(function(o) { return o.account === user.email; }).reverse(); // newest first

    if (orders.length === 0) {
        const empty = el('div', 'info-card');
        empty.appendChild(emptyState('No orders yet ₍ ᐢ.ˬ.ᐢ₎', 'Orders you place with this account will show up here.'));
        const shop = el('a', 'icon-btn modal-add-btn account-shop-btn', 'Start shopping ♡');
        shop.href = 'index.html#products-title';
        empty.appendChild(shop);
        box.appendChild(empty);
        return;
    }

    orders.forEach(function(order) { box.appendChild(buildOrderCard(order)); });

    // for shared phones/computers
    const clear = el('button', 'account-link-btn', 'Remove order history from this device');
    clear.type = 'button';
    clear.addEventListener('click', function() {
        if (!confirm('Remove ' + orders.length + ' saved order' + (orders.length === 1 ? '' : 's') +
            ' from this device? Your orders with the shop are not affected.')) return;
        // only this account's orders are removed
        const keep = loadList('plushies-orders').filter(function(o) { return o.account !== user.email; });
        localStorage.setItem('plushies-orders', JSON.stringify(keep));
        renderOrders();
        showToast('Order history removed from this device');
    });
    box.appendChild(clear);
}

/* ---------- Saved details ---------- */
function renderDetails() {
    const card = document.getElementById('details-card');
    card.innerHTML = '';
    const d = savedDetails();

    if (!d) {
        card.appendChild(el('p', '', 'Nothing saved yet. At checkout, leave "Save my contact and address" ticked and we’ll fill them in for you next time.'));
        return;
    }

    const list = el('dl', 'details-list');
    [['Name', d.name], ['Mobile', d.phone], ['Email', d.email || '(none)'], ['Address', joinAddress(d)]].forEach(function(pair) {
        list.appendChild(el('dt', '', pair[0]));
        list.appendChild(el('dd', '', pair[1]));
    });
    card.appendChild(list);
    card.appendChild(el('p', 'details-hint', 'Checkout fills these in for you. To change them, just edit them at checkout.'));

    const forget = el('button', 'icon-btn', 'Forget my details');
    forget.type = 'button';
    forget.addEventListener('click', function() {
        Auth.update({ details: null });
        renderDetails();
        showToast('Your details were removed from this device');
    });
    card.appendChild(forget);
}

/* ---------- Favorites ---------- */
function renderFavoritesCard() {
    const card = document.getElementById('favorites-card');
    card.innerHTML = '';
    if (favorites.length === 0) {
        card.appendChild(el('p', '', 'No favorites yet. Tap the ♡ on any plushie to save it here.'));
        return;
    }
    const row = el('div', 'fav-preview');
    favorites.slice(0, 6).forEach(function(f) { row.appendChild(linkToProduct(f.name, makeImg(f.img))); });
    if (favorites.length > 6) row.appendChild(el('span', 'fav-more', '+' + (favorites.length - 6)));
    card.appendChild(row);

    const open = el('button', 'icon-btn', '♡ See all ' + favorites.length + ' favorite' + (favorites.length === 1 ? '' : 's'));
    open.type = 'button';
    open.addEventListener('click', openFavorites);
    card.appendChild(open);
}

/* ---------- Log in / sign up ---------- */
function showFieldError(form, name, message) {
    form.querySelectorAll('.field').forEach(function(f) {
        f.classList.remove('invalid');
        f.querySelector('.field-error').textContent = '';
    });
    if (!message) return;
    const input = form.elements[name];
    const field = input.closest('.field');
    field.classList.add('invalid');
    field.querySelector('.field-error').textContent = message;
    input.focus();
}

function switchAuthTab(which) {
    const login = which === 'login';
    document.getElementById('login-form').hidden = !login;
    document.getElementById('signup-form').hidden = login;
    document.getElementById('tab-login').classList.toggle('active', login);
    document.getElementById('tab-signup').classList.toggle('active', !login);
    document.getElementById('tab-login').setAttribute('aria-selected', login);
    document.getElementById('tab-signup').setAttribute('aria-selected', !login);
    document.getElementById('account-title').textContent = login ? 'Log in 𐙚' : 'Sign up 𐙚';
    document.getElementById('account-subtitle').textContent = login
        ? 'Welcome back! Your orders are waiting'
        : 'Make an account to keep track of your orders';
}

document.getElementById('tab-login').addEventListener('click', function() { switchAuthTab('login'); });
document.getElementById('tab-signup').addEventListener('click', function() { switchAuthTab('signup'); });
document.querySelectorAll('[data-switch]').forEach(function(b) {
    b.addEventListener('click', function() { switchAuthTab(b.dataset.switch); });
});

function afterAuth(message) {
    if (nextPage) {
        location.href = nextPage;
        return;
    }
    showToast(message);
    showView();
    scrollTo(0, 0);
}

function wireAuthForm(form, run) {
    form.addEventListener('submit', async function(e) {
        e.preventDefault();
        const btn = form.querySelector('.auth-submit');
        btn.disabled = true;
        let result;
        try {
            result = await run(form.elements);
        } catch (err) {
            result = { ok: false, field: 'password', message: 'Something went wrong, please try again.' };
        }
        btn.disabled = false;
        if (!result.ok) { showFieldError(form, result.field, result.message); return; }
        showFieldError(form, null, '');
        form.reset();
        afterAuth(result.welcome);
    });
}

wireAuthForm(document.getElementById('login-form'), async function(f) {
    if (!f.email.value.trim()) return { ok: false, field: 'email', message: 'Please enter your email.' };
    if (!f.password.value) return { ok: false, field: 'password', message: 'Please enter your password.' };
    const r = await Auth.logIn(f.email.value, f.password.value);
    if (r.ok) r.welcome = 'Welcome back, ' + Auth.current().name.split(' ')[0] + '! ♡';
    return r;
});

wireAuthForm(document.getElementById('signup-form'), async function(f) {
    const r = await Auth.signUp(f.name.value, f.email.value, f.password.value);
    if (r.ok) r.welcome = 'Welcome to Plushies Paradise, ' + Auth.current().name.split(' ')[0] + '! ♡';
    return r;
});

/* ---------- Profile: photo, name, order updates, log out ---------- */
function renderProfile() {
    const user = Auth.current();
    const box = document.getElementById('profile-avatar');
    box.innerHTML = '';
    box.appendChild(avatarNode(user, 'profile-avatar-img'));
    if (user.tester) box.appendChild(el('span', 'tester-badge', 'Tester'));
    document.getElementById('photo-remove').hidden = !user.avatar;

    const nameInput = document.getElementById('profile-name');
    if (document.activeElement !== nameInput) nameInput.value = user.name;
    document.getElementById('name-save').disabled = true;
    document.getElementById('profile-email').textContent = user.email;
    const since = new Date(user.createdAt);
    document.getElementById('profile-since').textContent = isNaN(since) ? '' :
        since.toLocaleDateString('en-PH', { year: 'numeric', month: 'long', day: 'numeric' });
    document.getElementById('profile-updates').checked = user.updates;
    document.getElementById('account-title').textContent = 'Hi, ' + user.name.split(' ')[0] + '! 𐙚';
    document.getElementById('account-subtitle').textContent = 'Your orders, details and favorites';
}

document.getElementById('photo-input').addEventListener('change', async function(e) {
    const file = e.target.files[0];
    e.target.value = '';
    if (!file) return;
    try {
        const picture = await makeAvatar(file);
        if (!Auth.update({ avatar: picture })) { showToast('Couldn\u2019t save that photo, try a smaller one ♡'); return; }
        showToast('Profile photo updated ♡');
    } catch (err) {
        showToast(err.message);
    }
});

document.getElementById('photo-remove').addEventListener('click', function() {
    Auth.update({ avatar: null });
    showToast('Profile photo removed');
});

const nameForm = document.getElementById('name-form');
nameForm.elements.name.addEventListener('input', function() {
    const v = this.value.trim();
    document.getElementById('name-save').disabled = !v || v === Auth.current().name;
});
nameForm.addEventListener('submit', function(e) {
    e.preventDefault();
    const v = nameForm.elements.name.value.trim().replace(/\s+/g, ' ');
    if (v.length < 2) { showFieldError(nameForm, 'name', 'Please enter at least 2 letters.'); return; }
    showFieldError(nameForm, null, '');
    Auth.update({ name: v });
    nameForm.elements.name.blur();
    renderProfile();
    showToast('Name saved ♡');
});

document.getElementById('profile-updates').addEventListener('change', function() {
    Auth.update({ updates: this.checked });
    showToast(this.checked ? 'You\u2019ll get order updates ♡' : 'Order updates turned off');
});

document.getElementById('logout-btn').addEventListener('click', function() {
    Auth.logOut();
    showToast('You\u2019re logged out. See you soon! ♡');
    scrollTo(0, 0);
});

/* ---------- Which view ---------- */
function showView() {
    const user = Auth.current();
    document.getElementById('auth-view').hidden = !!user;
    document.getElementById('profile-view').hidden = !user;
    if (user) {
        renderProfile();
        renderOrders();
        renderDetails();
        renderFavoritesCard();
    } else {
        document.getElementById('auth-reason').hidden = nextPage !== 'checkout.html';
        switchAuthTab(params.get('mode') === 'signup' ? 'signup' : 'login');
    }
}

showView();
document.addEventListener('authchange', showView);

// keep the favorites preview in step when a heart is tapped in the favorites pop-up
document.addEventListener('click', function() { if (Auth.current()) setTimeout(renderFavoritesCard, 0); });

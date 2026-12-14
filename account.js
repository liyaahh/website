/* ---------- My account page (account.html) ----------
   Shows what this browser has saved: past orders (from checkout), the shopper's
   saved contact + address, and their favorites. Nothing here is sent anywhere. */

function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
}

function savedDetails() {
    try { return JSON.parse(localStorage.getItem('plushies-details')); } catch (err) { return null; }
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
    const orders = loadList('plushies-orders').slice().reverse(); // newest first

    if (orders.length === 0) {
        const empty = el('div', 'info-card');
        empty.appendChild(emptyState('No orders yet ₍ ᐢ.ˬ.ᐢ₎', 'Orders you place on this device will show up here.'));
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
        if (!confirm('Remove all ' + orders.length + ' saved order' + (orders.length === 1 ? '' : 's') +
            ' from this device? Your orders with the shop are not affected.')) return;
        localStorage.removeItem('plushies-orders');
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
        localStorage.removeItem('plushies-details');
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

/* ---------- Start ---------- */
renderOrders();
renderDetails();
renderFavoritesCard();

// keep the favorites preview in step when a heart is tapped in the favorites pop-up
document.addEventListener('click', function() { setTimeout(renderFavoritesCard, 0); });

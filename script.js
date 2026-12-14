/* ---------- Saved state (kept between visits) ---------- */
let cart = loadList('plushies-cart');           // [{ id, name, img, qty }]
let favorites = loadList('plushies-favorites'); // [{ id, name, img }]

function loadList(key) {
    try {
        const data = JSON.parse(localStorage.getItem(key));
        return Array.isArray(data) ? data : [];
    } catch (e) {
        return [];
    }
}

function saveState() {
    localStorage.setItem('plushies-cart', JSON.stringify(cart));
    localStorage.setItem('plushies-favorites', JSON.stringify(favorites));
}

function makeId(name, img) {
    return name + '|' + img;
}

function isFavorite(id) {
    return favorites.some(function(f) { return f.id === id; });
}

function cartCount() {
    return cart.reduce(function(sum, item) { return sum + item.qty; }, 0);
}

/* Prices come from products.js (priceOf), so the cart always shows current prices */
function cartLines() {
    return cart.map(function(item) {
        const price = typeof priceOf === 'function' ? priceOf(item.name, item.img) : null;
        return { item: item, price: price, total: price === null ? null : price * item.qty };
    });
}

function cartSubtotal() {
    return cartLines().reduce(function(sum, line) { return sum + (line.total || 0); }, 0);
}

// true when something in the cart has no price (e.g. a product that was removed)
function cartHasUnpricedItems() {
    return cartLines().some(function(line) { return line.price === null; });
}

function stockFor(item) {
    return typeof stockOf === 'function' ? stockOf(item.name, item.img) : null;
}

// Why checkout is blocked right now, or '' when the cart is fine
function cartProblem() {
    if (cartHasUnpricedItems()) return 'Remove items marked "Price unavailable" to check out';
    const soldOut = cart.some(function(item) { return stockFor(item) === 0; });
    if (soldOut) return 'Remove plushies marked "Sold out" to check out';
    const tooMany = cart.some(function(item) {
        const stock = stockFor(item);
        return stock !== null && item.qty > stock;
    });
    if (tooMany) return 'Some plushies have fewer in stock than in your cart. Lower the quantity to check out';
    return '';
}

function money(n) {
    return typeof formatPrice === 'function' ? formatPrice(n) : '₱' + n;
}

// lets the checkout page refresh its summary when the cart changes
function notifyCartChanged() {
    document.dispatchEvent(new Event('cartchange'));
}

/* ---------- Cart & favorites actions ---------- */
function addToCart(name, img, qty) {
    qty = qty || 1;
    const id = makeId(name, img);
    const existing = cart.find(function(item) { return item.id === id; });

    // never add more than are in stock
    const stock = stockFor({ name: name, img: img });
    let limitMessage = '';
    if (stock !== null) {
        const left = stock - (existing ? existing.qty : 0);
        if (left <= 0) {
            showToast(stock === 0 ? 'Sorry, ' + name + ' is sold out ♡' : 'You already have all ' + stock + ' in your cart ♡');
            return;
        }
        if (qty > left) {
            qty = left;
            limitMessage = 'Only ' + left + ' left, added ' + left + ' to Cart 🛒';
        }
    }

    if (existing) {
        existing.qty += qty;
    } else {
        cart.push({ id: id, name: name, img: img, qty: qty });
    }
    saveState();
    updateHeaderButtons(true, false);
    notifyCartChanged();
    showToast(limitMessage || 'Added ' + qty + ' to Cart 🛒');
}

function changeQty(id, delta) {
    const item = cart.find(function(i) { return i.id === id; });
    if (!item) return;
    const stock = stockFor(item);
    if (delta > 0 && stock !== null && item.qty + delta > stock) {
        showToast('Only ' + stock + ' in stock ♡');
        return;
    }
    item.qty += delta;
    if (item.qty <= 0) {
        removeFromCart(id);
        return;
    }
    saveState();
    updateHeaderButtons(true, false);
    renderCart();
    notifyCartChanged();
}

function removeFromCart(id) {
    cart = cart.filter(function(i) { return i.id !== id; });
    saveState();
    updateHeaderButtons(true, false);
    renderCart();
    notifyCartChanged();
    showToast('Removed from Cart 🛒');
}

function clearCart() {
    if (cart.length === 0) return;
    cart = [];
    saveState();
    updateHeaderButtons(true, false);
    renderCart();
    notifyCartChanged();
    showToast('Cart cleared 🛒');
}

function setFavorite(name, img, makeFav) {
    const id = makeId(name, img);
    if (makeFav && !isFavorite(id)) {
        favorites.push({ id: id, name: name, img: img });
    } else if (!makeFav) {
        favorites = favorites.filter(function(f) { return f.id !== id; });
    }
    saveState();
    updateHeaderButtons(false, true);
    syncHeartButtons();
    showToast(makeFav ? 'Added to Favorites ♥' : 'Removed from Favorites ♥');
}

/* ---------- Header buttons ---------- */
function updateHeaderButtons(bumpCart, bumpFav) {
    const count = cartCount();
    const cartBadge = document.getElementById('cart-count');
    cartBadge.textContent = count;
    cartBadge.classList.toggle('hidden', count === 0);

    const favBadge = document.getElementById('wishlist-count');
    favBadge.textContent = favorites.length;
    favBadge.classList.toggle('hidden', favorites.length === 0);

    const wishBtn = document.getElementById('wishlist-btn');
    wishBtn.classList.toggle('favorited', favorites.length > 0);
    wishBtn.querySelector('.heart-icon').textContent = favorites.length > 0 ? '♥' : '♡';

    if (bumpCart) bump(cartBadge);
    if (bumpFav) bump(favBadge);
}

function bump(el) {
    el.classList.remove('pop');
    void el.offsetWidth;
    el.classList.add('pop');
}

/* ---------- Shared modal helpers ---------- */
function showOverlay(overlayId) {
    const overlay = document.getElementById(overlayId);
    const box = overlay.querySelector('.modal-box');
    box.classList.remove('pop');
    void box.offsetWidth;
    box.classList.add('pop');
    overlay.style.display = 'flex';
}

function closeModal(overlayId) {
    document.getElementById(overlayId || 'modal-overlay').style.display = 'none';
}

document.addEventListener('keydown', function(e) {
    const confirmOpen = document.getElementById('confirm-overlay').style.display === 'flex';
    if (e.key === 'Escape') {
        if (confirmOpen) {
            // Only close the confirmation, leave the modal underneath open
            closeModal('confirm-overlay');
        } else {
            document.querySelectorAll('.modal-overlay').forEach(function(o) {
                o.style.display = 'none';
            });
        }
    } else if (e.key === 'Enter' && confirmOpen) {
        e.preventDefault();
        confirmAction();
    }
});

/* ---------- Confirmation modal ---------- */
let pendingAction = null; // { type: 'cart' | 'fav', name, img }

function openConfirm(type, name, img) {
    pendingAction = { type: type, name: name, img: img };
    const isCart = type === 'cart';

    document.getElementById('confirm-title').textContent = isCart ? 'Add to Cart? 🛒' : 'Add to Favorites? ♥';
    document.getElementById('confirm-img').src = img;
    document.getElementById('confirm-text').textContent = isCart
        ? 'How many ' + name + ' plushies would you like?'
        : 'Save ' + name + ' to your favorites?';
    document.getElementById('confirm-yes').textContent = isCart ? '🛒 Add to Cart' : '♥ Favorite';

    document.getElementById('confirm-qty').style.display = isCart ? 'flex' : 'none';
    document.getElementById('confirm-qty-input').value = 1;
    updateConfirmPrice();

    showOverlay('confirm-overlay');
    // pre-select the quantity for keyboard users on computers; on touch screens this would pop
    // the on-screen keyboard up over the pop-up, so they use the − / + buttons instead
    if (isCart && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
        document.getElementById('confirm-qty-input').select();
    }
}

// "₱899.00 each · Total ₱1,798.00" under the question, kept in step with the quantity
function updateConfirmPrice() {
    let line = document.getElementById('confirm-price');
    if (!line) {
        line = document.createElement('p');
        line.id = 'confirm-price';
        line.className = 'confirm-price';
        document.getElementById('confirm-text').after(line);
    }
    const a = pendingAction;
    const price = a && typeof priceOf === 'function' ? priceOf(a.name, a.img) : null;
    if (!a || price === null) {
        line.textContent = '';
        line.hidden = true;
        return;
    }
    line.hidden = false;
    line.textContent = a.type === 'cart'
        ? money(price) + ' each · Total ' + money(price * readConfirmQty())
        : money(price);
}

// most the shopper can pick in the Add to Cart pop-up: what's left in stock (99 if not tracked)
function confirmMaxQty() {
    const a = pendingAction;
    if (!a || a.type !== 'cart') return 99;
    const stock = stockFor(a);
    if (stock === null) return 99;
    const existing = cart.find(function(item) { return item.id === makeId(a.name, a.img); });
    return Math.max(1, stock - (existing ? existing.qty : 0));
}

function readConfirmQty() {
    const n = parseInt(document.getElementById('confirm-qty-input').value, 10);
    if (isNaN(n) || n < 1) return 1;
    return Math.min(n, confirmMaxQty());
}

function stepConfirmQty(delta) {
    const n = Math.max(1, Math.min(confirmMaxQty(), readConfirmQty() + delta));
    document.getElementById('confirm-qty-input').value = n;
    updateConfirmPrice();
}

function confirmAction() {
    if (!pendingAction) return;
    const a = pendingAction;
    pendingAction = null;
    closeModal('confirm-overlay');

    if (a.type === 'cart') {
        addToCart(a.name, a.img, readConfirmQty());
    } else {
        setFavorite(a.name, a.img, true);
    }
}

// Tidy the quantity box if someone types something odd
document.getElementById('confirm-qty-input').addEventListener('change', function() {
    this.value = readConfirmQty();
    updateConfirmPrice();
});
document.getElementById('confirm-qty-input').addEventListener('input', updateConfirmPrice);

function makeHeartButton(name, img) {
    const heartBtn = document.createElement('button');
    heartBtn.className = 'icon-btn modal-heart-btn';
    heartBtn.dataset.id = makeId(name, img);
    heartBtn.onclick = function() {
        if (isFavorite(makeId(name, img))) {
            setFavorite(name, img, false);
        } else {
            openConfirm('fav', name, img);
        }
    };
    paintHeart(heartBtn);
    return heartBtn;
}

function paintHeart(btn) {
    const fav = isFavorite(btn.dataset.id);
    btn.classList.toggle('favorited', fav);
    btn.textContent = fav ? '♥' : '♡';
}

// Keep every heart on screen in step with the favorites list
function syncHeartButtons() {
    document.querySelectorAll('.modal-heart-btn').forEach(paintHeart);
    if (document.getElementById('favorites-overlay').style.display === 'flex') {
        renderFavorites();
    }
}

function makeCartButton(name, img, label) {
    const cartBtn = document.createElement('button');
    cartBtn.className = 'icon-btn modal-add-btn';
    cartBtn.textContent = label || '🛒 Add to Cart';
    if (typeof isSoldOut === 'function' && isSoldOut(name, img)) {
        cartBtn.textContent = 'Sold out';
        cartBtn.disabled = true;
        cartBtn.classList.add('sold-out-btn');
        return cartBtn;
    }
    cartBtn.onclick = function() {
        openConfirm('cart', name, img);
    };
    return cartBtn;
}

function priceLabel(name, img, className) {
    const price = typeof priceOf === 'function' ? priceOf(name, img) : null;
    if (price === null) return null;
    const el = document.createElement('p');
    el.className = className;
    el.textContent = money(price);
    return el;
}


/* ---------- Cart modal ---------- */
function openCart() {
    renderCart();
    showOverlay('cart-overlay');
}

function renderCart() {
    const list = document.getElementById('cart-list');
    const summary = document.getElementById('cart-summary');
    list.innerHTML = '';

    if (cart.length === 0) {
        list.appendChild(emptyState('Your cart is empty ₍ ᐢ.ˬ.ᐢ₎', 'Add some squishy friends to get started!'));
        summary.style.display = 'none';
        return;
    }

    cart.forEach(function(item) {
        const row = document.createElement('div');
        row.className = 'cart-row';

        const img = linkToProduct(item.name, makeImg(item.img));

        const info = document.createElement('div');
        info.className = 'cart-info';
        const name = linkToProduct(item.name, document.createElement('span'));
        name.classList.add('cart-name');
        name.textContent = item.name;
        const unit = document.createElement('span');
        unit.className = 'cart-unit-price';
        const price = typeof priceOf === 'function' ? priceOf(item.name, item.img) : null;
        unit.textContent = price === null ? 'Price unavailable' : money(price) + ' each';
        const stock = stockFor(item);
        if (stock === 0) unit.textContent += ' · Sold out';
        else if (stock !== null && item.qty > stock) unit.textContent += ' · Only ' + stock + ' in stock';
        info.appendChild(name);
        info.appendChild(unit);

        const lineTotal = document.createElement('span');
        lineTotal.className = 'cart-line-total';
        lineTotal.textContent = price === null ? '—' : money(price * item.qty);

        const qty = document.createElement('div');
        qty.className = 'qty-controls';

        const minus = document.createElement('button');
        minus.className = 'icon-btn qty-btn';
        minus.textContent = '−';
        minus.setAttribute('aria-label', 'Decrease quantity');
        minus.onclick = function() { changeQty(item.id, -1); };

        const count = document.createElement('span');
        count.className = 'qty-count';
        count.textContent = item.qty;

        const plus = document.createElement('button');
        plus.className = 'icon-btn qty-btn';
        plus.textContent = '+';
        plus.setAttribute('aria-label', 'Increase quantity');
        plus.onclick = function() { changeQty(item.id, 1); };

        qty.appendChild(minus);
        qty.appendChild(count);
        qty.appendChild(plus);

        const remove = document.createElement('button');
        remove.className = 'icon-btn remove-btn';
        remove.textContent = '✕ Remove';
        remove.onclick = function() { removeFromCart(item.id); };

        row.appendChild(img);
        row.appendChild(info);
        row.appendChild(qty);
        row.appendChild(lineTotal);
        row.appendChild(remove);
        list.appendChild(row);
    });

    const total = cartCount();
    document.getElementById('cart-total').textContent =
        total + (total === 1 ? ' plushie' : ' plushies') + ' in your cart';
    document.getElementById('cart-subtotal').textContent = money(cartSubtotal());

    // can't check out while something has no price or isn't in stock
    const problem = cartProblem();
    const blocked = !!problem;
    const checkoutBtn = document.getElementById('checkout-btn');
    checkoutBtn.classList.toggle('disabled', blocked);
    checkoutBtn.setAttribute('aria-disabled', blocked);
    document.getElementById('cart-note').textContent = problem || 'Shipping is added at checkout';
    summary.style.display = 'flex';

    // free-delivery progress bar, just above the subtotal
    let bar = document.getElementById('cart-free-bar');
    if (!bar) {
        bar = document.createElement('div');
        bar.id = 'cart-free-bar';
        summary.parentNode.insertBefore(bar, summary);
    }
    renderFreeDeliveryBar(bar, cartSubtotal());
}

/* ---------- Free-delivery progress bar (cart pop-up and checkout) ---------- */
// Fills `box` with "You're ₱X away from free delivery" and a bar; hides it when free delivery is off.
function renderFreeDeliveryBar(box, subtotal) {
    if (typeof FREE_DELIVERY === 'undefined' || !FREE_DELIVERY || subtotal <= 0) {
        box.hidden = true;
        return;
    }
    const min = FREE_DELIVERY.minSubtotal;
    const reached = subtotal >= min;
    box.hidden = false;
    box.className = 'free-bar' + (reached ? ' free-bar-done' : '');
    box.innerHTML = '';

    const text = document.createElement('p');
    text.className = 'free-bar-text';
    if (reached) {
        text.textContent = 'Yay, ' + freeDeliveryName() + ' unlocked ♡';
    } else {
        text.appendChild(document.createTextNode('You\u2019re '));
        const gap = document.createElement('strong');
        gap.textContent = money(min - subtotal);
        text.appendChild(gap);
        text.appendChild(document.createTextNode(' away from ' + freeDeliveryName() + '! 🧸'));
    }

    const track = document.createElement('div');
    track.className = 'free-bar-track';
    track.setAttribute('role', 'progressbar');
    track.setAttribute('aria-label', 'Progress to ' + freeDeliveryName());
    track.setAttribute('aria-valuemin', '0');
    track.setAttribute('aria-valuemax', String(min));
    track.setAttribute('aria-valuenow', String(Math.min(subtotal, min)));
    const fill = document.createElement('div');
    fill.className = 'free-bar-fill';
    fill.style.width = Math.min(100, subtotal / min * 100) + '%';
    track.appendChild(fill);

    box.appendChild(text);
    box.appendChild(track);
}

/* ---------- Favorites modal ---------- */
function openFavorites() {
    renderFavorites();
    showOverlay('favorites-overlay');
}

function renderFavorites() {
    const grid = document.getElementById('favorites-grid');
    grid.innerHTML = '';

    if (favorites.length === 0) {
        grid.classList.remove('modal-grid');
        grid.appendChild(emptyState('No favorites yet ♡', 'Tap the ♡ on any plushie to save it here.'));
        return;
    }

    grid.classList.add('modal-grid');
    favorites.forEach(function(fav) {
        const cell = document.createElement('div');
        cell.className = 'grid-item';

        const img = linkToProduct(fav.name, makeImg(fav.img));

        const name = linkToProduct(fav.name, document.createElement('span'));
        name.classList.add('fav-name');
        name.textContent = fav.name;

        const btnRow = document.createElement('div');
        btnRow.className = 'grid-btn-row';
        btnRow.appendChild(makeCartButton(fav.name, fav.img, '🛒 Add'));
        btnRow.appendChild(makeHeartButton(fav.name, fav.img));

        cell.appendChild(img);
        cell.appendChild(name);
        const price = priceLabel(fav.name, fav.img, 'grid-price');
        if (price) cell.appendChild(price);
        cell.appendChild(btnRow);
        grid.appendChild(cell);
    });
}

function makeImg(src) {
    const img = document.createElement('img');
    img.src = src;
    img.alt = '';
    img.loading = 'lazy';
    return img;
}

// wraps a cart / favorites picture or name in a link to that plushie's page
function linkToProduct(name, node) {
    if (typeof productUrl !== 'function' || typeof findProduct !== 'function' || !findProduct(name)) return node;
    const a = document.createElement('a');
    a.href = productUrl(name);
    a.className = 'product-link';
    a.appendChild(node);
    return a;
}

function emptyState(title, text) {
    const box = document.createElement('div');
    box.className = 'empty-state';
    const t = document.createElement('p');
    t.className = 'empty-title';
    t.textContent = title;
    const s = document.createElement('p');
    s.textContent = text;
    box.appendChild(t);
    box.appendChild(s);
    return box;
}

/* ---------- Toast ---------- */
let toastTimer;
function showToast(message) {
    const toast = document.getElementById('toast');
    toast.textContent = message;
    toast.classList.add('show');

    clearTimeout(toastTimer);
    toastTimer = setTimeout(function() {
        toast.classList.remove('show');
    }, 1500);
}

/* ---------- Wire up header buttons ---------- */
document.getElementById('cart-btn').addEventListener('click', openCart);
document.getElementById('wishlist-btn').addEventListener('click', openFavorites);
updateHeaderButtons(false, false);

/* ---------- Explore by Animals carousel (home page only) ---------- */
const animalTrack = document.getElementById('explore-track');
if (animalTrack) {
    const animalItems = Array.from(animalTrack.querySelectorAll('.animal-item'));
    let activeAnimal = 0;

    const selectAnimal = function(index) {
        // wrap around so the arrows can keep cycling through every category
        activeAnimal = (index + animalItems.length) % animalItems.length;

        animalItems.forEach(function(item, i) {
            item.classList.toggle('active', i === activeAnimal);
        });

        // slide the chosen square to the middle of the row
        const item = animalItems[activeAnimal];
        const target = item.offsetLeft - (animalTrack.clientWidth - item.offsetWidth) / 2;
        animalTrack.scrollTo({ left: target, behavior: 'smooth' });
    };

    // Clicking a square follows its link to category.html?animal=...
    document.getElementById('explore-prev').addEventListener('click', function() {
        selectAnimal(activeAnimal - 1);
    });
    document.getElementById('explore-next').addEventListener('click', function() {
        selectAnimal(activeAnimal + 1);
    });

    selectAnimal(0);
}

/* ---------- Bouncy title (home page only) ---------- */
const bouncyTitle = document.querySelector('.bouncy-title');
if (bouncyTitle) {
    const text = bouncyTitle.textContent.trim();
    bouncyTitle.setAttribute('aria-label', text); // screen readers still read the plain title
    bouncyTitle.textContent = '';

    let letterIndex = 0;
    text.split(' ').forEach(function(word, w) {
        // real spaces between words, so the original word-spacing still applies
        if (w > 0) bouncyTitle.appendChild(document.createTextNode(' '));

        Array.from(word).forEach(function(ch) {
            const span = document.createElement('span');
            span.className = 'bounce-letter';
            span.setAttribute('aria-hidden', 'true');
            span.textContent = ch;
            span.style.animationDelay = (letterIndex * 0.1) + 's';
            bouncyTitle.appendChild(span);
            letterIndex++;
        });
    });
}

/* ---------- Keep the page from zooming with the mouse/keyboard (computers only) ----------
   Ctrl + mouse wheel and trackpad pinch both arrive as a wheel event with ctrlKey set.
   Ctrl+0 (reset zoom) is left alone so anyone already zoomed in can get back to normal.
   Pinch-zoom on phones and tablets is left ON on purpose: shoppers use it to look closely
   at product photos, and people with low vision rely on it.
*/
window.addEventListener('wheel', function(e) {
    if (e.ctrlKey || e.metaKey) e.preventDefault();
}, { passive: false });

window.addEventListener('keydown', function(e) {
    if ((e.ctrlKey || e.metaKey) && ['+', '=', '-', '_'].includes(e.key)) {
        e.preventDefault();
    }
});


/* ---------- Search bar (every page) ---------- */
document.querySelectorAll('.search-bar').forEach(function(form) {
    form.addEventListener('submit', function(e) {
        const input = form.querySelector('.search-input');
        input.value = input.value.trim();
        if (!input.value) {
            // nothing typed: stay here and nudge instead of opening an empty results page
            e.preventDefault();
            input.focus();
            bump(form);
            showToast('Type something to search ♡');
        }
    });
});

// a disabled Checkout link (unpriced items in the cart) shouldn't go anywhere
document.addEventListener('click', function(e) {
    const btn = e.target.closest('#checkout-btn.disabled');
    if (btn) {
        e.preventDefault();
        showToast('Remove unavailable items first ♡');
    }
});

/* ---------- Shop info: footer social links + details on the Help / Privacy / Terms pages ---------- */
window.addEventListener('DOMContentLoaded', function() {
    if (typeof SHOP_INFO === 'undefined') return;

    // <span data-shop="returnDays"></span> -> the value from SHOP_INFO in products.js
    document.querySelectorAll('[data-shop]').forEach(function(node) {
        const value = SHOP_INFO[node.dataset.shop];
        if (value !== undefined && value !== '') node.textContent = value;
    });

    // phone / email links
    document.querySelectorAll('[data-shop-link]').forEach(function(link) {
        const key = link.dataset.shopLink;
        const value = SHOP_INFO[key];
        if (!value) return;
        link.textContent = value;
        link.href = (key === 'email' ? 'mailto:' : 'tel:') + value.replace(/\s/g, '');
    });

    // social links: only the ones that are filled in
    const box = document.getElementById('footer-social-links');
    if (!box) return;
    [['instagram', 'Instagram'], ['tiktok', 'TikTok'], ['facebook', 'Facebook']].forEach(function(pair) {
        const url = SHOP_INFO[pair[0]];
        if (!url || !/^https:\/\//.test(url)) return;
        const p = document.createElement('p');
        const a = document.createElement('a');
        a.href = url;
        a.target = '_blank';
        a.rel = 'noopener';
        a.textContent = pair[1];
        p.appendChild(a);
        box.appendChild(p);
    });
    document.getElementById('footer-social').hidden = box.children.length === 0;
});

/* ---------- Music on/off (home page) ----------
   Music never starts by itself: the shopper turns it on with the 🔇/🔊 button.
   Their choice is remembered, so if they turned it on last time it starts again
   (browsers wait for the first tap or click on the page before allowing sound).
*/
(function() {
    const music = document.getElementById('bg-music');
    const btn = document.getElementById('music-btn');
    if (!music || !btn) return;
    music.volume = 0.5;

    function paint(on) {
        btn.textContent = on ? '🔊' : '🔇';
        btn.setAttribute('aria-pressed', on);
        btn.setAttribute('aria-label', on ? 'Turn music off' : 'Turn music on');
        btn.title = btn.getAttribute('aria-label');
        btn.classList.toggle('playing', on);
    }

    function start() {
        return music.play().then(function() { paint(true); return true; })
            .catch(function() { paint(false); return false; });
    }

    btn.addEventListener('click', function() {
        if (music.paused) {
            localStorage.setItem('plushies-music', 'on');
            start();
        } else {
            music.pause();
            localStorage.setItem('plushies-music', 'off');
            paint(false);
        }
    });

    // turned on last time: try again now, or as soon as the page is first tapped
    if (localStorage.getItem('plushies-music') === 'on') {
        start().then(function(ok) {
            if (ok) return;
            const resume = function(e) {
                if (e.target.closest('#music-btn')) return; // the button handles itself
                if (localStorage.getItem('plushies-music') === 'on' && music.paused) start();
            };
            document.addEventListener('pointerdown', resume, { once: true });
        });
    }
})();

/* ---------- Back button: return to exactly where the shopper was ----------
   Every page remembers its scroll position (and the Explore row's position) when the shopper leaves.
   Going Back, or reloading, puts them right where they were, after the page has drawn its plushies.
   Sort/filter choices are remembered by home.js and category.js. */
(function() {
    const key = 'plushies-place:' + location.pathname + location.search;
    const nav = performance.getEntriesByType && performance.getEntriesByType('navigation')[0];
    const returning = nav && (nav.type === 'back_forward' || nav.type === 'reload');

    // we restore the position ourselves, because the plushie grids are drawn by script after loading
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';

    function save() {
        const track = document.getElementById('explore-track');
        sessionStorage.setItem(key, JSON.stringify({ y: window.scrollY, explore: track ? track.scrollLeft : 0 }));
    }
    window.addEventListener('pagehide', save);
    // also save just before following a link, in case the browser skips pagehide
    document.addEventListener('click', function(e) {
        if (e.target.closest('a[href]')) save();
    }, true);

    if (!returning) return;
    let place = null;
    try { place = JSON.parse(sessionStorage.getItem(key)); } catch (err) { place = null; }
    if (!place) return;

    let userScrolled = false;
    function restore() {
        if (userScrolled) return;
        window.scrollTo({ top: place.y, behavior: 'instant' });
        const track = document.getElementById('explore-track');
        if (track && place.explore) track.scrollTo({ left: place.explore, behavior: 'instant' });
    }
    // once the page's own scripts have drawn the grid, then again when fonts and pictures have settled
    window.addEventListener('DOMContentLoaded', function() { requestAnimationFrame(restore); });
    window.addEventListener('load', function() { requestAnimationFrame(restore); });
    // stop correcting the moment the shopper scrolls by themselves
    ['wheel', 'touchstart', 'keydown'].forEach(function(type) {
        window.addEventListener(type, function() { userScrolled = true; }, { once: true, passive: true });
    });
})();

/* ---------- ☰ Categories menu (header, every page) ----------
   Built from CATEGORIES in products.js, so new categories and plushies show up by themselves. */
window.addEventListener('DOMContentLoaded', function() {
    const btn = document.getElementById('cat-menu-btn');
    const menu = document.getElementById('cat-menu');
    if (!btn || !menu || typeof CATEGORIES === 'undefined') return;

    const here = new URLSearchParams(location.search).get('animal');
    const onCategoryPage = /category\.html$/.test(location.pathname);

    function option(href, text, extra, extraClass, active) {
        const a = document.createElement('a');
        a.className = 'sort-option' + (active ? ' active' : '');
        a.href = href;
        a.setAttribute('role', 'menuitem');
        const name = document.createElement('span');
        name.textContent = text;
        a.appendChild(name);
        if (extra) {
            const side = document.createElement('span');
            side.className = extraClass;
            side.textContent = extra;
            a.appendChild(side);
        }
        return a;
    }

    let total = 0;
    Object.keys(CATEGORIES).forEach(function(slug) { total += CATEGORIES[slug].products.length; });
    const all = option('index.html#products-title', 'All products', String(total), 'cat-count', false);
    all.classList.add('cat-all');
    menu.appendChild(all);

    Object.keys(CATEGORIES).forEach(function(slug) {
        const cat = CATEGORIES[slug];
        const count = cat.products.length;
        menu.appendChild(option('category.html?animal=' + slug, cat.name,
            count ? String(count) : 'coming soon', count ? 'cat-count' : 'cat-soon',
            onCategoryPage && slug === here));
    });

    function toggle(open) {
        const isOpen = typeof open === 'boolean' ? open : !menu.classList.contains('open');
        menu.classList.toggle('open', isOpen);
        btn.setAttribute('aria-expanded', isOpen);
    }
    btn.addEventListener('click', function(e) { e.stopPropagation(); toggle(); });
    document.addEventListener('click', function(e) { if (!menu.contains(e.target)) toggle(false); });
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape' && menu.classList.contains('open')) { toggle(false); btn.focus(); }
    });

    // highlight the account button on the account page
    if (/account\.html$/.test(location.pathname)) {
        const acc = document.getElementById('account-btn');
        if (acc) acc.classList.add('active');
    }
});

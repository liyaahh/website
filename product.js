/* ---------- Product page (product.html?id=hello-kitty) ---------- */
const productSlug = new URLSearchParams(window.location.search).get('id') || '';
const entry = findProductBySlug(productSlug);

function el(id) {
    return document.getElementById(id);
}

/* ---------- Breadcrumb: Home › Sanrio › Kuromi ---------- */
function renderBreadcrumb() {
    const nav = el('breadcrumb');
    const parts = [{ text: 'Home', href: 'index.html' }];
    if (entry) {
        parts.push(entry.categorySlug
            ? { text: entry.group, href: 'category.html?animal=' + entry.categorySlug }
            : { text: entry.group, href: 'search.html?q=' + encodeURIComponent(entry.group.toLowerCase()) });
        parts.push({ text: entry.product.name });
    }
    parts.forEach(function(part, i) {
        if (i > 0) {
            const sep = document.createElement('span');
            sep.className = 'breadcrumb-sep';
            sep.textContent = '›';
            nav.appendChild(sep);
        }
        const node = document.createElement(part.href ? 'a' : 'span');
        node.textContent = part.text;
        if (part.href) node.href = part.href;
        else node.setAttribute('aria-current', 'page');
        nav.appendChild(node);
    });
}

/* ---------- Photo gallery ---------- */
function renderGallery(p) {
    const photos = [p.img].concat(Array.isArray(p.photos) ? p.photos : []);
    const main = el('gallery-main-img');
    main.src = photos[0];
    main.alt = p.name + ' plushie';

    if (photos.length < 2) return;
    const thumbs = el('gallery-thumbs');
    thumbs.hidden = false;
    photos.forEach(function(src, i) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'gallery-thumb' + (i === 0 ? ' active' : '');
        btn.setAttribute('aria-label', 'Show photo ' + (i + 1) + ' of ' + photos.length);
        const img = document.createElement('img');
        img.src = src;
        img.alt = '';
        btn.appendChild(img);
        btn.addEventListener('click', function() {
            thumbs.querySelectorAll('.gallery-thumb').forEach(function(t) { t.classList.remove('active'); });
            btn.classList.add('active');
            main.src = src;
            main.classList.remove('pop');
            void main.offsetWidth;
            main.classList.add('pop');
        });
        thumbs.appendChild(btn);
    });
}

/* ---------- Stock + quantity ---------- */
function inCartQty(p) {
    const item = cart.find(function(i) { return i.id === makeId(p.name, p.img); });
    return item ? item.qty : 0;
}

// how many more of this plushie the shopper can still add (99 when stock isn't tracked)
function canStillAdd(p) {
    const stock = stockOf(p.name, p.img);
    return stock === null ? 99 : Math.max(0, stock - inCartQty(p));
}

function readQty(p) {
    const n = parseInt(el('product-qty-input').value, 10);
    const max = Math.max(1, canStillAdd(p));
    return Math.max(1, Math.min(isNaN(n) ? 1 : n, max));
}

function renderBuyState(p) {
    const stock = stockOf(p.name, p.img);
    const left = canStillAdd(p);
    const label = el('product-stock');
    const note = el('product-buy-note');
    const addBtn = el('product-add');
    const input = el('product-qty-input');

    label.hidden = false;
    label.className = 'stock-label';
    if (stock === null) {
        label.hidden = true;
    } else if (stock === 0) {
        label.textContent = 'Sold out';
        label.classList.add('sold-out');
    } else if (stock <= LOW_STOCK) {
        label.textContent = 'Only ' + stock + ' left!';
        label.classList.add('low');
    } else {
        label.textContent = 'In stock';
        label.classList.add('in-stock');
    }

    input.max = Math.max(1, left);
    input.value = readQty(p);

    const blocked = stock === 0 || left === 0;
    addBtn.disabled = blocked;
    el('qty-minus').disabled = blocked;
    el('qty-plus').disabled = blocked;
    input.disabled = blocked;
    addBtn.textContent = stock === 0 ? 'Sold out' : '🛒 Add to Cart';

    note.hidden = !(stock > 0 && left === 0);
    note.textContent = note.hidden ? '' : 'You already have all ' + stock + ' in your cart ♡';
}

function setupBuying(p) {
    el('qty-minus').addEventListener('click', function() {
        el('product-qty-input').value = readQty(p) - 1;
        el('product-qty-input').value = readQty(p);
    });
    el('qty-plus').addEventListener('click', function() {
        const before = readQty(p);
        el('product-qty-input').value = before + 1;
        if (readQty(p) === before && canStillAdd(p) <= before) {
            showToast('Only ' + canStillAdd(p) + ' more available ♡');
        }
        el('product-qty-input').value = readQty(p);
    });
    el('product-qty-input').addEventListener('change', function() {
        this.value = readQty(p);
    });
    el('product-add').addEventListener('click', function() {
        addToCart(p.name, p.img, readQty(p));
    });

    // heart button, same as everywhere else
    const heart = makeHeartButton(p.name, p.img);
    heart.classList.add('product-heart');
    heart.setAttribute('aria-label', 'Add to favorites');
    document.querySelector('.buy-row').appendChild(heart);

    // the cart can change from the cart pop-up on this page too
    document.addEventListener('cartchange', function() { renderBuyState(p); });
    renderBuyState(p);
}

/* ---------- Details ---------- */
function renderDetails(p) {
    el('detail-size').textContent = p.size || 'Ask us ♡';
    el('detail-material').textContent = p.material || DEFAULT_DETAILS.material;
    el('detail-care').textContent = p.care || DEFAULT_DETAILS.care;
    el('detail-delivery').textContent = SHIPPING_OPTIONS.map(function(o) {
        return o.name.replace(' Delivery', '') + ' ' + formatPrice(o.fee) + ' (' + o.detail + ')';
    }).join(' · ');
}

/* ---------- "You may also like": the next plushies from the same group, then others ---------- */
function renderRelated(current) {
    const all = allProductEntries();
    const start = all.findIndex(function(e) { return e.product === current.product; });
    const ordered = all.slice(start + 1).concat(all.slice(0, start));
    const sameGroup = ordered.filter(function(e) { return e.group === current.group; });
    const others = ordered.filter(function(e) { return e.group !== current.group; });
    const picks = sameGroup.concat(others).slice(0, 4);
    if (picks.length === 0) return;

    const grid = el('related-grid');
    picks.forEach(function(e) {
        const p = e.product;
        grid.appendChild(buildProductCard({
            name: p.name, img: p.img, price: p.price, oldPrice: p.oldPrice, stock: p.stock
        }, true));
    });
    el('related').hidden = false;
}

/* ---------- Start ---------- */
renderBreadcrumb();

if (!entry) {
    document.title = 'Not found | Plushies Paradise -`♡´-';
    el('product-missing').hidden = false;
} else {
    const p = entry.product;
    document.title = p.name + ' | Plushies Paradise -`♡´-';

    el('product-group').textContent = entry.group;
    el('product-name').textContent = p.name;
    el('product-desc').textContent = p.desc || '';
    el('product-price').textContent = typeof p.price === 'number' ? formatPrice(p.price) : 'Price coming soon';

    const onSale = typeof p.price === 'number' && p.oldPrice > p.price;
    if (onSale) {
        el('product-old-price').hidden = false;
        el('product-old-price').textContent = formatPrice(p.oldPrice);
        el('product-badge').hidden = false;
        el('product-badge').textContent = 'Sale';
    }

    renderGallery(p);
    renderDetails(p);
    if (typeof p.price === 'number') {
        setupBuying(p);
    } else {
        document.querySelector('.buy-row').hidden = true;
    }
    if (isSoldOut(p.name, p.img)) {
        el('product-badge').hidden = false;
        el('product-badge').textContent = 'Sold out';
        el('product-badge').classList.add('sold-out-badge');
    }

    el('product-view').hidden = false;
    renderRelated(entry);
}

/* ---------- "‹ Back" button ----------
   Came here from another page of the shop (home, a category, search, the cart...)?
   Then the top-left button says "‹ Back" and returns there, at the same spot with the same sort/filter.
   Opened from outside (a shared link, a new tab)? It stays "‹ Home". */
(function() {
    const btn = document.querySelector('.back-btn');
    if (!btn || !document.referrer || history.length < 2) return;
    let from;
    try { from = new URL(document.referrer); } catch (err) { return; }
    if (from.origin !== location.origin || from.href === location.href) return;
    btn.textContent = '‹ Back';
    btn.setAttribute('aria-label', 'Go back to the previous page');
    btn.addEventListener('click', function(e) {
        e.preventDefault();
        history.back();
    });
})();

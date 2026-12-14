/* ---------- Home page: "Products" section ----------
   Shows every plushie from products.js (Sanrio and every category) as the home page cards,
   with sorting, a category filter and an "In stock only" switch.
   Nothing here needs changing when you add plushies: they appear automatically. */

const shelf = document.getElementById('home-products');

// remembered while the shopper browses, so coming back from a product page keeps their choice
const saved = JSON.parse(sessionStorage.getItem('plushies-home-shelf') || '{}');
let shelfSort = saved.sort || 'featured';
let shelfFilter = saved.filter || 'all';
let shelfInStock = !!saved.inStock;

function saveShelf() {
    sessionStorage.setItem('plushies-home-shelf', JSON.stringify({ sort: shelfSort, filter: shelfFilter, inStock: shelfInStock }));
}

// every plushie with its category, in the order products.js lists them
function shelfEntries() {
    return allProductEntries().map(function(e, i) {
        return { product: e.product, slug: e.categorySlug, order: i };
    });
}

/* ---------- Cards (same look as before: picture, name, price) ---------- */
function buildShelfItem(p, animate) {
    const item = document.createElement('a');
    item.className = 'item';
    item.href = productUrl(p.name);
    if (animate) item.classList.add('shelf-pop');

    const img = document.createElement('img');
    img.src = p.img;
    img.alt = p.name;
    img.className = 'centered-image';
    img.id = 'images';
    img.loading = 'lazy';
    img.decoding = 'async';

    const name = document.createElement('h1');
    name.className = 'dt';
    name.style.textAlign = 'center';
    name.textContent = p.name;

    item.appendChild(img);
    item.appendChild(name);

    if (typeof p.price === 'number') {
        const price = document.createElement('p');
        price.className = 'item-price';
        if (typeof p.oldPrice === 'number' && p.oldPrice > p.price) {
            const was = document.createElement('s');
            was.className = 'item-old-price';
            was.textContent = money(p.oldPrice);
            price.appendChild(was);
            price.appendChild(document.createTextNode(' '));
        }
        price.appendChild(document.createTextNode(money(p.price)));
        if (isSoldOut(p.name, p.img)) price.appendChild(document.createTextNode(' · Sold out'));
        item.appendChild(price);
    }
    return item;
}

function renderShelf(animate) {
    let list = shelfEntries();
    if (shelfFilter !== 'all') list = list.filter(function(e) { return e.slug === shelfFilter; });
    if (shelfInStock) list = list.filter(function(e) { return !isSoldOut(e.product.name, e.product.img); });

    const price = function(e) { return typeof e.product.price === 'number' ? e.product.price : Infinity; };
    if (shelfSort === 'price-asc') list.sort(function(a, b) { return price(a) - price(b) || a.order - b.order; });
    if (shelfSort === 'price-desc') list.sort(function(a, b) { return (price(b) === Infinity ? -1 : price(b)) - (price(a) === Infinity ? -1 : price(a)) || a.order - b.order; });
    if (shelfSort === 'name') list.sort(function(a, b) { return a.product.name.localeCompare(b.product.name); });

    shelf.innerHTML = '';
    document.getElementById('item-count').textContent = list.length + (list.length === 1 ? ' item' : ' items');

    if (list.length === 0) {
        shelf.classList.add('is-empty');
        shelf.appendChild(emptyState('Nothing here right now ₍ ᐢ.ˬ.ᐢ₎', 'Try another category, or turn off "In stock only".'));
        return;
    }
    shelf.classList.remove('is-empty');
    list.forEach(function(e) { shelf.appendChild(buildShelfItem(e.product, animate)); });
    alignToolbar();
}

/* ---------- Line the toolbar up with the photos ----------
   Sort/Show start at the left edge of the first photo, and "In stock only" + the count end at the
   right edge of the last photo in the first row, at every screen size. */
const toolbar = document.querySelector('.home-toolbar');
const fullRowWidth = {};

function alignToolbar() {
    toolbar.style.maxWidth = '';
    const photos = Array.from(shelf.querySelectorAll('.item #images'));
    if (photos.length === 0) return;
    // the first row: photos at the same height as the first one (ignoring the pop-in animation)
    const firstTop = photos[0].offsetTop;
    const row = photos.filter(function(img) { return img.offsetTop === firstTop; });
    // offsetLeft/offsetWidth ignore the pop-in animation's scaling, so this is right even mid-animation
    const last = row[row.length - 1];
    const left = row[0].offsetLeft;
    const right = last.offsetLeft + last.offsetWidth;
    // the row is centred, so its width (and the same space on both sides) lines everything up
    let width = right - left;
    // a row with more plushies after it is a full row: remember its width for this window size.
    // When a filter leaves only one short row, keep that full width so the buttons don't get squashed.
    if (photos.length > row.length) fullRowWidth[window.innerWidth] = width;
    else if (fullRowWidth[window.innerWidth]) width = Math.max(width, fullRowWidth[window.innerWidth]);
    toolbar.style.maxWidth = Math.round(width) + 'px';
}

// re-measure whenever the grid changes size (window resized, phone rotated), after the new layout is in place
if (typeof ResizeObserver === 'function') {
    new ResizeObserver(function() { requestAnimationFrame(alignToolbar); }).observe(shelf);
}
// safety net: check again once resizing has stopped
let alignTimer = null;
window.addEventListener('resize', function() {
    clearTimeout(alignTimer);
    alignTimer = setTimeout(alignToolbar, 150);
});

/* ---------- Dropdowns (same style as the category page's Sort menu) ---------- */
function setupDropdown(btnId, menuId, onPick) {
    const btn = document.getElementById(btnId);
    const menu = document.getElementById(menuId);
    function toggle(open) {
        const isOpen = typeof open === 'boolean' ? open : !menu.classList.contains('open');
        // only one menu open at a time
        document.querySelectorAll('.home-toolbar .sort-menu.open').forEach(function(m) {
            if (m !== menu) { m.classList.remove('open'); m.previousElementSibling.setAttribute('aria-expanded', 'false'); }
        });
        menu.classList.toggle('open', isOpen);
        btn.setAttribute('aria-expanded', isOpen);
    }
    btn.addEventListener('click', function(e) { e.stopPropagation(); toggle(); });
    menu.addEventListener('click', function(e) {
        const opt = e.target.closest('.sort-option');
        if (!opt) return;
        onPick(opt);
        toggle(false);
    });
    document.addEventListener('click', function(e) { if (!menu.contains(e.target)) toggle(false); });
    document.addEventListener('keydown', function(e) { if (e.key === 'Escape') toggle(false); });
}

function markActive(menuId, value, attr) {
    let label = '';
    document.querySelectorAll('#' + menuId + ' .sort-option').forEach(function(o) {
        const on = o.dataset[attr] === value;
        o.classList.toggle('active', on);
        if (on) label = o.dataset.label || o.textContent;
    });
    return label;
}

// filter menu: All + every category that has plushies, with how many
function buildFilterMenu() {
    const menu = document.getElementById('filter-menu');
    const entries = shelfEntries();
    const options = [{ value: 'all', label: 'All', count: entries.length }];
    Object.keys(CATEGORIES).forEach(function(slug) {
        const count = CATEGORIES[slug].products.length;
        if (count > 0) options.push({ value: slug, label: CATEGORIES[slug].name, count: count });
    });
    if (!options.some(function(o) { return o.value === shelfFilter; })) shelfFilter = 'all';
    options.forEach(function(o) {
        const b = document.createElement('button');
        b.className = 'sort-option';
        b.setAttribute('role', 'menuitem');
        b.dataset.filter = o.value;
        b.dataset.label = o.label;
        b.textContent = o.label + ' (' + o.count + ')';
        menu.appendChild(b);
    });
}

function paintControls() {
    document.getElementById('sort-label').textContent = markActive('sort-menu', shelfSort, 'sort');
    document.getElementById('filter-label').textContent = markActive('filter-menu', shelfFilter, 'filter');
    const stockBtn = document.getElementById('stock-btn');
    stockBtn.classList.toggle('active', shelfInStock);
    stockBtn.setAttribute('aria-pressed', shelfInStock);
}

setupDropdown('sort-btn', 'sort-menu', function(opt) {
    shelfSort = opt.dataset.sort;
    saveShelf(); paintControls(); renderShelf(true);
});
setupDropdown('filter-btn', 'filter-menu', function(opt) {
    shelfFilter = opt.dataset.filter;
    saveShelf(); paintControls(); renderShelf(true);
});
document.getElementById('stock-btn').addEventListener('click', function() {
    shelfInStock = !shelfInStock;
    saveShelf(); paintControls(); renderShelf(true);
});

/* ---------- Start ---------- */
buildFilterMenu();
paintControls();
renderShelf(false);

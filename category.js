/* Category data, prices and the product card live in products.js */

/* ---------- Read the category from the address (?animal=bears) ---------- */
const slug = new URLSearchParams(window.location.search).get('animal');
const category = CATEGORIES[slug];

// the sort choice is remembered for each category while the shopper browses (so Back keeps it)
const sortKey = 'plushies-sort:' + slug;
let currentSort = sessionStorage.getItem(sortKey) || 'featured';
let currentView = localStorage.getItem('plushies-grid-view') === 'compact' ? 'compact' : 'comfy';

/* ---------- Render ---------- */
function renderProducts(animate) {
    const grid = document.getElementById('product-grid');
    grid.innerHTML = '';

    const products = category ? category.products.slice() : [];
    if (currentSort === 'price-asc') products.sort(function(a, b) { return a.price - b.price; });
    if (currentSort === 'price-desc') products.sort(function(a, b) { return b.price - a.price; });

    document.getElementById('item-count').textContent =
        products.length + (products.length === 1 ? ' item' : ' items');

    if (products.length === 0) {
        grid.classList.add('is-empty');
        const box = emptyState(
            category ? 'No ' + category.name.toLowerCase() + ' yet ₍ ᐢ.ˬ.ᐢ₎' : 'Category not found ₍ ᐢ.ˬ.ᐢ₎',
            category ? 'New squishy friends are on their way, check back soon!' : 'Head back home and pick an animal to explore.'
        );
        box.classList.add('category-empty');
        grid.appendChild(box);
        return;
    }

    grid.classList.remove('is-empty');
    products.forEach(function(p) {
        grid.appendChild(buildProductCard(p, animate));
    });
}

/* ---------- Grid view toggle ---------- */
function setView(view, animate) {
    currentView = view;
    localStorage.setItem('plushies-grid-view', view);

    const grid = document.getElementById('product-grid');
    grid.classList.toggle('view-comfy', view === 'comfy');
    grid.classList.toggle('view-compact', view === 'compact');

    document.querySelectorAll('.view-btn').forEach(function(btn) {
        btn.classList.toggle('active', btn.dataset.view === view);
    });

    if (animate) renderProducts(true);
}

document.querySelectorAll('.view-btn').forEach(function(btn) {
    btn.addEventListener('click', function() { setView(btn.dataset.view, true); });
});

/* ---------- Sort dropdown ---------- */
const sortBtn = document.getElementById('sort-btn');
const sortMenu = document.getElementById('sort-menu');

function toggleSortMenu(open) {
    const isOpen = typeof open === 'boolean' ? open : !sortMenu.classList.contains('open');
    sortMenu.classList.toggle('open', isOpen);
    sortBtn.setAttribute('aria-expanded', isOpen);
}

sortBtn.addEventListener('click', function(e) {
    e.stopPropagation();
    toggleSortMenu();
});

sortMenu.querySelectorAll('.sort-option').forEach(function(opt) {
    opt.addEventListener('click', function() {
        currentSort = opt.dataset.sort;
        sessionStorage.setItem(sortKey, currentSort);
        sortMenu.querySelectorAll('.sort-option').forEach(function(o) {
            o.classList.toggle('active', o === opt);
        });
        document.getElementById('sort-label').textContent = opt.textContent;
        toggleSortMenu(false);
        renderProducts(true);
    });
});

document.addEventListener('click', function(e) {
    if (!sortMenu.contains(e.target)) toggleSortMenu(false);
});
document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape') toggleSortMenu(false);
});

/* ---------- Start ---------- */
const pageName = category ? category.name : 'Not found';
document.title = pageName + ' | Plushies Paradise -`♡´-';
document.getElementById('category-title').textContent = category ? category.name + ' 𐙚' : 'Oops!';
document.querySelector('#category-subtitle i').textContent = category ? category.subtitle : '';

// show the remembered sort choice in the menu
sortMenu.querySelectorAll('.sort-option').forEach(function(o) {
    const on = o.dataset.sort === currentSort;
    o.classList.toggle('active', on);
    if (on) document.getElementById('sort-label').textContent = o.textContent;
});

setView(currentView, false);
// pop the cards in on a fresh visit, but not when coming Back, so the page looks just as it was left
const navType = (performance.getEntriesByType('navigation')[0] || {}).type;
renderProducts(navType !== 'back_forward');

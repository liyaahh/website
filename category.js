/* ---------- Category data ----------
   Add products to a category's list like this:
   { name: 'Boba the Giant Panda', img: 'image/panda.jpg', price: 1299, oldPrice: 1599 }
   oldPrice is optional: when it's there the card shows a "Sale" badge.
*/
const CATEGORIES = {
    bears:     { name: 'Bears',     subtitle: 'Big, cuddly and ready for bear hugs',  products: [] },
    bunnies:   { name: 'Bunnies',   subtitle: 'Soft ears, softer hearts',             products: [] },
    frogs:     { name: 'Frogs',     subtitle: 'Hop into something squishy',           products: [] },
    dogs:      { name: 'Dogs',      subtitle: 'Loyal friends who never shed',         products: [] },
    foxes:     { name: 'Foxes',     subtitle: 'Fluffy tails and sly little smiles',   products: [] },
    cows:      { name: 'Cows',      subtitle: 'Simply udderly adorable',              products: [] },
    axolotls:  { name: 'Axolotls',  subtitle: 'Smiley friends from the water',        products: [] },
    capybaras: { name: 'Capybaras', subtitle: 'The chillest buddies around',          products: [] },
    dinosaurs: { name: 'Dinosaurs', subtitle: 'Tiny roars, big cuddles',              products: [] },
    whales:    { name: 'Whales',    subtitle: 'A whale of a hug',                     products: [] },
    cats:      { name: 'Cats',      subtitle: 'Purr-fectly squishy companions',       products: [] },
    pandas:    { name: 'Pandas',    subtitle: 'Black, white and lovable all over',    products: [] },
    dragons:   { name: 'Dragons',   subtitle: 'Legendary levels of fluff',            products: [] }
};

const CURRENCY = '₱';

/* ---------- Read the category from the address (?animal=bears) ---------- */
const slug = new URLSearchParams(window.location.search).get('animal');
const category = CATEGORIES[slug];

let currentSort = 'featured';
let currentView = localStorage.getItem('plushies-grid-view') === 'compact' ? 'compact' : 'comfy';

function formatPrice(n) {
    return CURRENCY + Number(n).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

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
        const card = document.createElement('div');
        card.className = 'product-card';
        if (animate) card.classList.add('pop');

        const imgWrap = document.createElement('div');
        imgWrap.className = 'product-img';
        const img = document.createElement('img');
        img.src = p.img;
        img.alt = p.name;
        imgWrap.appendChild(img);

        if (p.oldPrice && p.oldPrice > p.price) {
            const badge = document.createElement('span');
            badge.className = 'sale-badge';
            badge.textContent = 'Sale';
            imgWrap.appendChild(badge);
        }

        const name = document.createElement('span');
        name.className = 'product-name';
        name.textContent = p.name;

        const price = document.createElement('div');
        price.className = 'product-price';
        price.textContent = formatPrice(p.price);
        if (p.oldPrice && p.oldPrice > p.price) {
            const old = document.createElement('s');
            old.className = 'product-old-price';
            old.textContent = formatPrice(p.oldPrice);
            price.appendChild(old);
        }

        // Same Add to Cart / heart buttons (and confirmation pop-up) as the home page
        const btnRow = document.createElement('div');
        btnRow.className = 'grid-btn-row';
        btnRow.appendChild(makeCartButton(p.name, p.img));
        btnRow.appendChild(makeHeartButton(p.name, p.img));

        card.appendChild(imgWrap);
        card.appendChild(name);
        card.appendChild(price);
        card.appendChild(btnRow);
        grid.appendChild(card);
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

setView(currentView, false);
renderProducts(true);

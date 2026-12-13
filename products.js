/* ---------- All plushie data, prices and shop settings (shared by every page) ---------- */

/* The Sanrio characters shown on the home page.
   If you add or change one on the home page, update it here too so search can find it.
   PRICES ARE PLACEHOLDERS: change each "price" to your real selling price (in pesos).
   You can also add oldPrice (e.g. oldPrice: 1099) to show it as on sale. */
const SANRIO_PLUSHIES = [
    { name: "My Melody", price: 899, img: "image/cute angelic my melody pfp♡✙ς.jpg", desc: "Born at the forest in Mariland, the hood her grandma made is the hallmark of My Melody. She is cheerful and her long ears are antennas for friendship.", tags: "bunny rabbit pink" },
    { name: "Kuromi", price: 899, img: "image/kuromi, sanrio, cute, aesthetic.png", desc: "She may appear rowdy and free-spirited, but Kuromi is actually quite girly on the inside. Her favourite food is pickled onions.", tags: "bunny rabbit imp black" },
    { name: "Cinnamoroll", price: 899, img: "image/download.jpg", desc: "A boy puppy born far away and high above the clouds, Cinnamoroll has big ears and a curly tail. He can fly by flapping his big ears.", tags: "dog puppy white blue" },
    { name: "Hello Kitty", price: 999, img: "image/hellokitty(1).jpg", desc: "Born in the suburbs of London, Hello Kitty wears a red ribbon on her left ear and has a twin sister, Mimmy. She always says, You can never have too many friends!", tags: "cat kitten white bow" },
    { name: "Pompompurin", price: 849, img: "image/Pompompurin.jpg", desc: "A laidback golden retriever boy, Pompompurin's trademark is his burnt brown beret. His favourite food is mama's pudding.", tags: "dog puppy golden retriever yellow" },
    { name: "Keropi", price: 749, img: "image/keropi1.jpg", desc: "Residing at the Donut Pond with his family, Keroppi is full of energy and popular with all the folks in Donut Pond.", tags: "frog green" },
    { name: "Bad Badtz-Maru", price: 749, img: "image/maru.jpg", desc: "Born in Oahu, Hawaii, Badtz-maru is a mischievous penguin boy. He attracts lots of attention when he walks Pochi the alligator.", tags: "penguin black" },
    { name: "Little Twin Stars", price: 1099, img: "image/little twin stars.jpg", desc: "Born in a galaxy far, far away on Compassion Star, Kiki and Lala are two tiny twin stars.", tags: "star stars twins" },
    { name: "Tuxedo Sam", price: 749, img: "image/tuxedo(1).jpg", desc: "Born on Tuxedo Island in Antarctica, Tuxedo Sam is an emperor penguin boy with a collection of 365 bow ties.", tags: "penguin bow tie" },
    { name: "Pochacco", price: 799, img: "image/pochacco꒱.jpg", desc: "Born in Uguisu Alley on the outskirts of Fuwafuwa Town, Pochacco is a curious boy dog who likes going for walks.", tags: "dog puppy white" },
    { name: "Hangyodon", price: 699, img: "image/hangyodon.jpg", desc: "Born as a merman in China, Hangyodon is great at making people laugh. He is best friends with Sayuri, the octopus.", tags: "fish merman green" },
    { name: "Pekkle", price: 699, img: "image/pekkle(1).jpg", desc: "Born in Cairns, Australia, Pekkle is a nice, gentle boy duck who is learning to swim from Pitch, the fish.", tags: "duck white" },
    { name: "Gudetama", price: 599, img: "image/Sanrio Toys _ Sanrio Gudetama Yellow And White Plush _ Color_ White_Yellow _ Size_ Osbb.jpg", desc: "Like an egg, Gudetama has no gender. It never eats and never gets hungry, but it likes to sip soy sauce.", tags: "egg yellow lazy" },
    { name: "Aggretsuko", price: 949, img: "image/Sanrio Toys _ Nwt Sealed Gund Stuffed Sanrio Aggretsuko.jpg", desc: "A red panda who works in accounting, Aggretsuko copes with her true feelings by going to karaoke and singing death metal.", tags: "red panda panda" }
];

/* Category products.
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

/* ---------- Shop settings for checkout (change these to suit your shop) ---------- */
const SHIPPING_OPTIONS = [
    { id: 'standard', name: 'Standard Delivery', detail: '3–5 business days', fee: 120 },
    { id: 'express',  name: 'Express Delivery',  detail: '1–2 business days', fee: 250 }
];

const PAYMENT_METHODS = [
    { id: 'cod',   name: 'Cash on Delivery', detail: 'Pay the courier when your plushies arrive' },
    { id: 'gcash', name: 'GCash',            detail: "We'll message you our GCash details to pay" },
    { id: 'maya',  name: 'Maya',             detail: "We'll message you our Maya details to pay" },
    { id: 'bank',  name: 'Bank Transfer',    detail: "We'll message you our bank details to pay" }
];

/* Where finished orders get sent: your Google Apps Script web app link (see ORDER-SETUP.md).
   Paste it between the quotes, e.g. 'https://script.google.com/macros/s/AKfy.../exec'
   While it's null, orders are only saved in the shopper's own browser and the confirmation says "Test mode". */
const ORDER_ENDPOINT = null;

/* ---------- Price lookup (used by the cart and checkout) ---------- */
// Finds the current price of a cart item, so the cart always shows today's prices
function findProduct(name, img) {
    const sanrio = SANRIO_PLUSHIES.find(function(p) { return p.name === name; });
    if (sanrio) return sanrio;
    let found = null;
    Object.keys(CATEGORIES).forEach(function(slug) {
        CATEGORIES[slug].products.forEach(function(p) {
            if (!found && p.name === name && (!img || p.img === img)) found = p;
        });
    });
    return found;
}

function priceOf(name, img) {
    const p = findProduct(name, img);
    return p && typeof p.price === 'number' ? p.price : null;
}

function formatPrice(n) {
    return CURRENCY + Number(n).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

/* ---------- Product card (used by category and search pages) ---------- */
function buildProductCard(p, animate) {
    const card = document.createElement('div');
    card.className = 'product-card';
    if (animate) card.classList.add('pop');

    const imgWrap = document.createElement('div');
    imgWrap.className = 'product-img';
    const img = document.createElement('img');
    img.src = p.img;
    img.alt = p.name;
    imgWrap.appendChild(img);

    const onSale = p.price != null && p.oldPrice && p.oldPrice > p.price;
    if (onSale) {
        const badge = document.createElement('span');
        badge.className = 'sale-badge';
        badge.textContent = 'Sale';
        imgWrap.appendChild(badge);
    }
    card.appendChild(imgWrap);

    if (p.group) {
        const group = document.createElement('span');
        group.className = 'product-group';
        group.textContent = p.group;
        card.appendChild(group);
    }

    const name = document.createElement('span');
    name.className = 'product-name';
    name.textContent = p.name;
    card.appendChild(name);

    if (p.price != null) {
        const price = document.createElement('div');
        price.className = 'product-price';
        price.textContent = formatPrice(p.price);
        if (onSale) {
            const old = document.createElement('s');
            old.className = 'product-old-price';
            old.textContent = formatPrice(p.oldPrice);
            price.appendChild(old);
        }
        card.appendChild(price);
    }

    // Same Add to Cart / heart buttons (and confirmation pop-up) as the home page
    const btnRow = document.createElement('div');
    btnRow.className = 'grid-btn-row';
    btnRow.appendChild(makeCartButton(p.name, p.img));
    btnRow.appendChild(makeHeartButton(p.name, p.img));
    card.appendChild(btnRow);

    return card;
}

/* ---------- Search ---------- */
// Every plushie in one list, with the text search looks through
function allPlushies() {
    const list = SANRIO_PLUSHIES.map(function(p) {
        return {
            name: p.name, img: p.img, price: p.price, oldPrice: p.oldPrice, group: 'Sanrio',
            text: [p.name, p.desc, p.tags, 'sanrio'].join(' ')
        };
    });
    Object.keys(CATEGORIES).forEach(function(slug) {
        const cat = CATEGORIES[slug];
        cat.products.forEach(function(p) {
            list.push({
                name: p.name, img: p.img, price: p.price, oldPrice: p.oldPrice, group: cat.name,
                text: [p.name, p.desc || '', p.tags || '', cat.name, slug].join(' ')
            });
        });
    });
    return list;
}

// "bunnies" -> also try "bunny", "foxes" -> "fox", "bears" -> "bear"
function wordForms(word) {
    const forms = [word];
    if (word.length > 4 && word.endsWith('ies')) forms.push(word.slice(0, -3) + 'y');
    if (word.length > 3 && word.endsWith('es')) forms.push(word.slice(0, -2));
    if (word.length > 2 && word.endsWith('s')) forms.push(word.slice(0, -1));
    return forms;
}

// A plushie matches when every word typed appears somewhere in its text
function searchPlushies(query) {
    const words = query.toLowerCase().split(/\s+/).filter(Boolean);
    if (words.length === 0) return [];
    return allPlushies().filter(function(p) {
        const text = p.text.toLowerCase();
        return words.every(function(w) {
            return wordForms(w).some(function(f) { return text.includes(f); });
        });
    });
}

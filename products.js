/* ---------- All plushie data, prices and shop settings (shared by every page) ---------- */

/* The Sanrio characters shown on the home page.
   If you add or change one on the home page, update it here too so search can find it.

   PLACEHOLDERS: "price", "size" and "stock" below are made-up examples. Change them to your real ones:
     price    your selling price in pesos
     size     shown on the product page, e.g. "25 cm tall"
     stock    how many you have. 0 shows "Sold out" and turns off Add to Cart; 1–3 shows "Only 2 left!".
              Leave stock out completely if you don't want to track it.
   Optional extras for any plushie:
     oldPrice   e.g. oldPrice: 1099 to show it as on sale
     photos     more pictures for its product page, e.g. photos: ["image/kuromi-back.jpg", "image/kuromi-side.jpg"]
     material   e.g. "Soft polyester plush" (otherwise DEFAULT_DETAILS below is used)
     care       e.g. "Hand wash only" (otherwise DEFAULT_DETAILS below is used)
   Each product page's link is made from its name, e.g. product.html?id=hello-kitty */
const SANRIO_PLUSHIES = [
    { name: "My Melody", price: 899, img: "image/web/my-melody.webp", desc: "Born at the forest in Mariland, the hood her grandma made is the hallmark of My Melody. She is cheerful and her long ears are antennas for friendship.", tags: "bunny rabbit pink", size: "25 cm tall", stock: 12 },
    { name: "My Melody Baby Bear", price: 999, img: "image/web/my-melody-baby-bear.webp", desc: "My Melody dressed as a baby bear, with a fuzzy pink bear hood, a lace bonnet trim, a little bib with her M initial, a pacifier and soft bloomers.", tags: "bunny rabbit pink bear baby costume bonnet bib", size: "20 cm tall", stock: 5 },
    { name: "My Melody with Glasses", price: 949, img: "image/web/my-melody-glasses.webp", desc: "A bookish My Melody in clear pink glasses, a frilly pink bonnet with bunny ears and a ribboned skirt. Small enough to carry everywhere.", tags: "bunny rabbit pink glasses bonnet dress", size: "15 cm tall", stock: 4 },
    { name: "My Melody Bunny Hood", price: 949, img: "image/web/my-melody-bunny-hood.webp", desc: "My Melody in a white bunny hood with frilly pink trim and a pink ruffled dress tied with a satin bow. Extra soft, extra floppy ears.", tags: "bunny rabbit pink white hood dress ruffle", size: "25 cm tall", stock: 6 },
    { name: "My Melody Rose Bonnet", price: 1199, img: "image/web/my-melody-rose-bonnet.webp", desc: "A dreamy lolita-style My Melody in a wide lace bonnet trimmed with satin roses and long pink ribbons, plus a white lace dress with a big pink bow.", tags: "bunny rabbit pink white lace lolita bonnet roses dress", size: "20 cm tall", stock: 3 },
    { name: "Kuromi", price: 899, img: "image/web/kuromi.webp", desc: "She may appear rowdy and free-spirited, but Kuromi is actually quite girly on the inside. Her favourite food is pickled onions.", tags: "bunny rabbit imp black", size: "25 cm tall", stock: 10 },
    { name: "Cinnamoroll", price: 899, img: "image/web/cinnamoroll.webp", desc: "A boy puppy born far away and high above the clouds, Cinnamoroll has big ears and a curly tail. He can fly by flapping his big ears.", tags: "dog puppy white blue", size: "28 cm tall", stock: 8 },
    { name: "Hello Kitty", price: 999, img: "image/web/hello-kitty.webp", desc: "Born in the suburbs of London, Hello Kitty wears a red ribbon on her left ear and has a twin sister, Mimmy. She always says, You can never have too many friends!", tags: "cat kitten white bow", size: "30 cm tall", stock: 15 },
    { name: "Hello Kitty White Kitty", price: 1099, img: "image/web/hello-kitty-white-kitty.webp", desc: "Hello Kitty in a fluffy white cat costume, with a big pink bow and a sheer pink ribbon around her neck. Long, cloud-soft fur all over.", tags: "cat kitten white pink bow costume fluffy", size: "25 cm tall", stock: 5 },
    { name: "Pompompurin", price: 849, img: "image/web/pompompurin.webp", desc: "A laidback golden retriever boy, Pompompurin's trademark is his burnt brown beret. His favourite food is mama's pudding.", tags: "dog puppy golden retriever yellow", size: "25 cm tall", stock: 6 },
    { name: "Keropi", price: 749, img: "image/web/keropi.webp", desc: "Residing at the Donut Pond with his family, Keroppi is full of energy and popular with all the folks in Donut Pond.", tags: "frog green", size: "22 cm tall", stock: 9 },
    { name: "Bad Badtz-Maru", price: 749, img: "image/web/bad-badtz-maru.webp", desc: "Born in Oahu, Hawaii, Badtz-maru is a mischievous penguin boy. He attracts lots of attention when he walks Pochi the alligator.", tags: "penguin black", size: "22 cm tall", stock: 7 },
    { name: "Little Twin Stars", price: 1099, img: "image/web/little-twin-stars.webp", desc: "Born in a galaxy far, far away on Compassion Star, Kiki and Lala are two tiny twin stars.", tags: "star stars twins", size: "2 plushies, 20 cm tall each", stock: 2 },
    { name: "Tuxedo Sam", price: 749, img: "image/web/tuxedo-sam.webp", desc: "Born on Tuxedo Island in Antarctica, Tuxedo Sam is an emperor penguin boy with a collection of 365 bow ties.", tags: "penguin bow tie", size: "22 cm tall", stock: 5 },
    { name: "Pochacco", price: 799, img: "image/web/pochacco.webp", desc: "Born in Uguisu Alley on the outskirts of Fuwafuwa Town, Pochacco is a curious boy dog who likes going for walks.", tags: "dog puppy white", size: "24 cm tall", stock: 11 },
    { name: "Hangyodon", price: 699, img: "image/web/hangyodon.webp", desc: "Born as a merman in China, Hangyodon is great at making people laugh. He is best friends with Sayuri, the octopus.", tags: "fish merman green", size: "22 cm tall", stock: 4 },
    { name: "Pekkle", price: 699, img: "image/web/pekkle.webp", desc: "Born in Cairns, Australia, Pekkle is a nice, gentle boy duck who is learning to swim from Pitch, the fish.", tags: "duck white", size: "20 cm tall", stock: 6 },
    { name: "Gudetama", price: 599, img: "image/web/gudetama.webp", desc: "Like an egg, Gudetama has no gender. It never eats and never gets hungry, but it likes to sip soy sauce.", tags: "egg yellow lazy", size: "18 cm wide", stock: 14 },
    { name: "Aggretsuko", price: 949, img: "image/web/aggretsuko.webp", desc: "A red panda who works in accounting, Aggretsuko copes with her true feelings by going to karaoke and singing death metal.", tags: "red panda panda", size: "25 cm tall", stock: 3 }
];

/* Category products.
   Add products to a category's list like this:
   { name: 'Boba the Giant Panda', img: 'image/web/panda.webp', price: 1299, oldPrice: 1599,
     desc: 'A big, huggable panda...', size: '40 cm tall', stock: 5 }
   oldPrice is optional: when it's there the card shows a "Sale" badge.
   desc, size, stock, photos, material and care work the same as for the Sanrio plushies above.
   Every plushie needs its own name: the name is used for its product page link.
*/
const CATEGORIES = {
    // the Sanrio list above, shown as its own category too (category.html?animal=sanrio)
    sanrio:    { name: 'Sanrio',    subtitle: 'All your favourite Sanrio friends',    products: SANRIO_PLUSHIES },
    bears:     { name: 'Bears',     subtitle: 'Big, cuddly and ready for bear hugs',  products: [
        { name: 'Baby Romper Bear', price: 899, img: 'image/web/bear-baby-romper.webp', desc: 'A honey-brown teddy with rosy cheeks, dressed in a cream romper and bonnet covered in tiny bear faces, tied with soft white ribbons.', tags: 'teddy brown baby romper bonnet outfit', size: '25 cm tall', stock: 6 },
        { name: 'Piggy Hood Bear', price: 899, img: 'image/web/bear-piggy-hood.webp', desc: 'A teddy who wants to be a piglet: a fluffy pink pig hood with a little green sprout on top, and a pink knit cardigan with a lace collar.', tags: 'teddy pig piggy pink hood costume cardigan', size: '25 cm tall', stock: 5 },
        { name: 'Rosie Ribbon Bear', price: 799, img: 'image/web/bear-rosie-ribbon.webp', desc: 'A classic cinnamon-brown teddy with satin pink bows on her ear and neck, and heart-shaped paw pads.', tags: 'teddy brown pink bow ribbon classic', size: '30 cm tall', stock: 8 },
        { name: 'Plaid Bow Bear', price: 749, img: 'image/web/bear-plaid-bow.webp', desc: 'A soft latte-coloured bear with a white muzzle, blushing cheeks and a beige plaid bow.', tags: 'teddy tan beige plaid check bow', size: '28 cm tall', stock: 7 },
        { name: 'Biscuit the Fuzzy Bear', price: 699, img: 'image/web/bear-fuzzy-biscuit.webp', desc: 'An extra-shaggy beige teddy with a frayed chiffon bow. Its long, fluffy fur makes it the softest bear on the shelf.', tags: 'teddy beige fuzzy shaggy fluffy bow', size: '22 cm tall', stock: 9 },
        { name: 'Snowy Mini Bear', price: 599, img: 'image/web/bear-snowy-mini.webp', desc: 'A small, snow-white teddy with fluffy fur and a thin pink ribbon. Just the right size to hold in one hand.', tags: 'teddy white small mini pink ribbon', size: '18 cm tall', stock: 10 }
    ] },
    bunnies:   { name: 'Bunnies',   subtitle: 'Soft ears, softer hearts',             products: [
        { name: 'Sweetheart Crochet Bunny', price: 649, img: 'image/web/bunny-sweetheart-crochet.webp', desc: 'A hand-crocheted white bunny in squishy chenille yarn, hugging a pink heart, with a little pink bow on one ear.', tags: 'rabbit white crochet handmade knit heart pink bow', size: '18 cm tall', stock: 6 },
        { name: 'Heart Paw Bunny', price: 849, img: 'image/web/bunny-heart-paw.webp', desc: 'A fluffy white lop bunny with fuzzy pink bows by her ears and pastel heart patches on her feet.', tags: 'rabbit white lop fluffy pink bow heart paws', size: '25 cm tall', stock: 7 },
        { name: 'Ribbon Fluff Bunny', price: 749, img: 'image/web/bunny-ribbon-fluff.webp', desc: 'A shaggy, snow-white bunny with long floppy ears, each tied with a pink satin ribbon.', tags: 'rabbit white shaggy fluffy floppy pink ribbon', size: '22 cm tall', stock: 8 },
        { name: 'Blushing Lop Bunny', price: 899, img: 'image/web/bunny-blushing-lop.webp', desc: 'A dangly white lop bunny with extra-long pink-lined ears, rosy cheeks and shiny black eyes.', tags: 'rabbit white lop long ears pink blush', size: '30 cm tall', stock: 5 },
        { name: 'Vintage Rose Bunny', price: 1099, img: 'image/web/bunny-vintage-rose.webp', desc: 'A vintage-style cream bunny with jointed arms and legs, dusty-pink ears and paw pads, and crinkled silk ribbons.', tags: 'rabbit cream vintage antique jointed pink ribbon', size: '28 cm tall', stock: 3 },
        { name: 'Grumpy Lace Bunny', price: 799, img: 'image/web/bunny-grumpy-lace.webp', desc: 'An extra-fluffy white bunny with a famously grumpy face, a sheer lace collar and a pink hair clip.', tags: 'rabbit white fluffy grumpy lace collar hair clip', size: '22 cm tall', stock: 6 },
        { name: 'Satin Bow Lop Bunny', price: 949, img: 'image/web/bunny-satin-bow-lop.webp', desc: 'A soft cream lop bunny with a ruffled white collar, a long pink satin bow and a tiny cartoon hair clip.', tags: 'rabbit cream lop ruffle collar pink satin bow hair clip', size: '26 cm tall', stock: 4 },
        { name: 'Cotton Puff Bunny', price: 899, img: 'image/web/bunny-cotton-puff.webp', desc: 'A round, fluffy white bunny with pink-lined ears, blushing cheeks, peach paw pads and a lace ribbon.', tags: 'rabbit white fluffy round pink blush lace ribbon', size: '25 cm tall', stock: 7 },
        { name: 'Pink Bow Snuggle Bunny', price: 849, img: 'image/web/bunny-pink-bow-snuggle.webp', desc: 'A cuddly white lop bunny with a fuzzy pink bow on her head and pink heart stitches on her feet.', tags: 'rabbit white lop fluffy pink bow heart paws', size: '25 cm tall', stock: 6 }
    ] },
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

/* Shown on a product page when a plushie doesn't have its own material / care text */
const DEFAULT_DETAILS = {
    material: 'Super-soft polyester plush with polyester fibre filling',
    care: 'Surface wash with a damp cloth and mild soap. Air dry. Not suitable for the washing machine.'
};

/* Stock label rules: at or below this number the page says "Only N left!" */
const LOW_STOCK = 3;

/* ---------- Shop info: used by the footer and the Help, Privacy and Terms pages ----------
   Change these to your real details. Social links left as '' are simply not shown. */
const SHOP_INFO = {
    name: 'Plushies Paradise',
    email: 'plushiesparadise@gmail.com',
    phone: '+639942004898',
    instagram: '',   // e.g. 'https://www.instagram.com/plushiesparadise'
    tiktok: '',      // e.g. 'https://www.tiktok.com/@plushiesparadise'
    facebook: '',    // e.g. 'https://www.facebook.com/plushiesparadise'

    // PLACEHOLDERS: check these match how you actually run the shop
    deliveryAreas: 'anywhere in the Philippines',
    processingTime: '1–2 business days',   // time to pack an order before it ships
    replyTime: 'within 24 hours',          // how fast you message customers after an order
    paymentDeadline: '48 hours',           // for GCash / Maya / bank transfer orders
    returnDays: 7,                         // days to report a damaged or wrong item
    keepOrdersFor: '2 years',              // how long order details are kept (privacy policy)
    policyUpdated: 'December 14, 2026'     // change when you edit the Privacy or Terms page
};

/* ---------- Shop settings for checkout (change these to suit your shop) ---------- */
const SHIPPING_OPTIONS = [
    { id: 'standard', name: 'Standard Delivery', detail: '3–5 business days', fee: 120 },
    { id: 'express',  name: 'Express Delivery',  detail: '1–2 business days', fee: 250 }
];

/* Free delivery: once the plushies add up to at least minSubtotal pesos, the delivery options
   listed in `options` (by id, from SHIPPING_OPTIONS above) become free. A progress bar in the cart
   and at checkout shows shoppers how close they are.
   To turn it off, write:  const FREE_DELIVERY = null;
   IMPORTANT: copy any changes into FREE_DELIVERY in order-receiver/Code.gs too. */
const FREE_DELIVERY = { minSubtotal: 1500, options: ['standard'] };

// what a delivery option costs for this order, after free delivery
function deliveryFee(option, subtotal) {
    if (FREE_DELIVERY && FREE_DELIVERY.options.indexOf(option.id) !== -1 && subtotal >= FREE_DELIVERY.minSubtotal) return 0;
    return option.fee;
}

// "free standard delivery" / "free delivery" (when every option qualifies)
function freeDeliveryName() {
    if (!FREE_DELIVERY) return '';
    const names = SHIPPING_OPTIONS.filter(function(o) { return FREE_DELIVERY.options.indexOf(o.id) !== -1; });
    if (names.length === SHIPPING_OPTIONS.length) return 'free delivery';
    return 'free ' + names.map(function(o) { return o.name.toLowerCase(); }).join(' or ');
}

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

/* ---------- Promo codes (change these to suit your shop) ----------
   Shoppers type a code at checkout. Each code needs:
     code         what shoppers type (capitals or not doesn't matter)
     type         'percent' = % off the plushies, 'amount' = pesos off the plushies,
                  'freeship' = free delivery
     value        the % or pesos off (not needed for 'freeship')
   Optional:
     label        short description shown to the shopper
     minSubtotal  plushies must add up to at least this many pesos
     maxDiscount  biggest discount a 'percent' code can give, in pesos
     starts       first day it works, 'YYYY-MM-DD' (Philippine time)
     expires      last day it works, 'YYYY-MM-DD' (Philippine time)
   To stop a code, delete its line. IMPORTANT: copy any changes into PROMO_CODES in
   order-receiver/Code.gs too, so your Google Sheet double-checks discounts correctly. */
const PROMO_CODES = [
    { code: 'LAUNCH10', type: 'percent',  value: 10,  label: '10% off for our launch', maxDiscount: 500, expires: '2027-01-31' },
    { code: 'HELLO100', type: 'amount',   value: 100, label: '₱100 off orders of ₱1,000+', minSubtotal: 1000 },
    { code: 'FREESHIP', type: 'freeship',             label: 'Free delivery on orders of ₱1,500+', minSubtotal: 1500 }
];

// today's date in the Philippines as 'YYYY-MM-DD', so codes start and end at Manila midnight
function shopToday() {
    return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Manila', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
}

// Works out what a code is worth for this order.
// Returns { ok, promo, discount, message, reason }: when it doesn't work (yet), reason is
// 'unknown', 'not-started', 'expired' or 'minimum' (order too small) and message explains it.
function checkPromo(code, subtotal, shippingFee) {
    const typed = String(code || '').trim().toUpperCase();
    const promo = PROMO_CODES.find(function(p) { return p.code.toUpperCase() === typed; });
    if (!promo) return { ok: false, reason: 'unknown', discount: 0, message: 'That code doesn\u2019t exist. Check the spelling ♡' };
    const today = shopToday();
    if (promo.starts && today < promo.starts) return { ok: false, reason: 'not-started', promo: promo, discount: 0, message: promo.code + ' isn\u2019t active yet.' };
    if (promo.expires && today > promo.expires) return { ok: false, reason: 'expired', promo: promo, discount: 0, message: promo.code + ' has expired.' };
    if (promo.minSubtotal && subtotal < promo.minSubtotal) {
        return { ok: false, reason: 'minimum', promo: promo, discount: 0,
                 message: 'Add ' + money(promo.minSubtotal - subtotal) + ' more to use ' + promo.code + '.' };
    }
    let discount = 0;
    if (promo.type === 'percent') {
        discount = Math.round(subtotal * promo.value / 100);
        if (promo.maxDiscount) discount = Math.min(discount, promo.maxDiscount);
    } else if (promo.type === 'amount') {
        discount = Math.min(promo.value, subtotal);
    } else if (promo.type === 'freeship') {
        discount = shippingFee;
    }
    return { ok: true, promo: promo, discount: discount, message: '' };
}

/* ---------- Product pages: links, lookup and stock ---------- */
// "Bad Badtz-Maru" -> "bad-badtz-maru"
function slugify(name) {
    return String(name).toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
}

// Every plushie with where it belongs: { product, group, categorySlug }
function allProductEntries() {
    const list = [];
    Object.keys(CATEGORIES).forEach(function(slug) {
        CATEGORIES[slug].products.forEach(function(p) {
            list.push({ product: p, group: CATEGORIES[slug].name, categorySlug: slug });
        });
    });
    return list;
}

function productUrl(name) {
    return 'product.html?id=' + encodeURIComponent(slugify(name));
}

function findProductBySlug(slug) {
    return allProductEntries().find(function(e) { return slugify(e.product.name) === slug; }) || null;
}

// Number in stock, or null when stock isn't tracked for that plushie
function stockOf(name, img) {
    const p = findProduct(name, img);
    return p && typeof p.stock === 'number' ? Math.max(0, Math.floor(p.stock)) : null;
}

function isSoldOut(name, img) {
    return stockOf(name, img) === 0;
}

/* ---------- Price lookup (used by the cart and checkout) ---------- */
// Finds the current price of a cart item, so the cart always shows today's prices
function findProduct(name, img) {
    let found = null;
    Object.keys(CATEGORIES).forEach(function(slug) {
        CATEGORIES[slug].products.forEach(function(p) {
            if (!found && p.name === name && (!img || p.img === img)) found = p;
        });
    });
    // a Sanrio plushie saved in a cart before its photo moved still finds its price by name
    return found || SANRIO_PLUSHIES.find(function(p) { return p.name === name; }) || null;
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

    // picture and name open the plushie's own page
    const imgWrap = document.createElement('a');
    imgWrap.className = 'product-img';
    imgWrap.href = productUrl(p.name);
    const img = document.createElement('img');
    img.src = p.img;
    img.alt = p.name;
    img.loading = 'lazy';   // only downloads when the card scrolls into view
    img.decoding = 'async';
    imgWrap.appendChild(img);

    const onSale = p.price != null && p.oldPrice && p.oldPrice > p.price;
    const soldOut = p.stock === 0;
    if (onSale || soldOut) {
        const badge = document.createElement('span');
        badge.className = 'sale-badge' + (soldOut ? ' sold-out-badge' : '');
        badge.textContent = soldOut ? 'Sold out' : 'Sale';
        imgWrap.appendChild(badge);
    }
    card.appendChild(imgWrap);

    if (p.group) {
        const group = document.createElement('span');
        group.className = 'product-group';
        group.textContent = p.group;
        card.appendChild(group);
    }

    const name = document.createElement('a');
    name.className = 'product-name';
    name.href = productUrl(p.name);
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
    const list = [];
    Object.keys(CATEGORIES).forEach(function(slug) {
        const cat = CATEGORIES[slug];
        cat.products.forEach(function(p) {
            list.push({
                name: p.name, img: p.img, price: p.price, oldPrice: p.oldPrice, stock: p.stock, group: cat.name,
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

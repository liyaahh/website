/* ---------- Accounts: sign up, log in, profile ----------
   TEST MODE: accounts are kept in this browser only (localStorage). That's enough to
   try the whole flow, but an account made on one phone won't exist on another, and
   it isn't real security. Before launch this file is the one place to change: swap
   the inside of the Auth functions for a sign-in service (for example Firebase
   Authentication) and the rest of the site keeps working as it is.

   Passwords are never stored as typed: only a salted SHA-256 hash is kept. */

// Seeded on every browser so the flow can be tried straight away.
// Log in with admin@example.com / admin123 (see TESTER-ACCOUNT.md).
// That password is easy to guess, so EMPTY THIS LIST BEFORE LAUNCH.
const TEST_ACCOUNTS = [
    {
        email: 'admin@example.com',
        name: 'Admin Tester',
        salt: '229ca35c139db261e4102ea6013305e6',
        hash: 'be04133493094b635ecc7ceca709cb236d2736e29b92fb6669e1a203963b5fb6',
        tester: true
    }
];

const Auth = (function() {
    const ACCOUNTS_KEY = 'plushies-accounts';
    const SESSION_KEY = 'plushies-session';

    function readAccounts() {
        let list;
        try { list = JSON.parse(localStorage.getItem(ACCOUNTS_KEY)) || {}; } catch (err) { list = {}; }
        TEST_ACCOUNTS.forEach(function(t) {
            if (!list[t.email]) {
                list[t.email] = Object.assign({ avatar: null, details: null, updates: true, createdAt: new Date().toISOString() }, t);
            }
        });
        return list;
    }

    function writeAccounts(list) {
        localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(list));
    }

    function cleanEmail(email) {
        return String(email || '').trim().toLowerCase();
    }

    function randomHex(bytes) {
        const a = new Uint8Array(bytes);
        crypto.getRandomValues(a);
        return Array.from(a, function(b) { return b.toString(16).padStart(2, '0'); }).join('');
    }

    async function hashPassword(salt, password) {
        const data = new TextEncoder().encode(salt + ':' + password);
        const digest = await crypto.subtle.digest('SHA-256', data);
        return Array.from(new Uint8Array(digest), function(b) { return b.toString(16).padStart(2, '0'); }).join('');
    }

    // what the rest of the site sees (never the hash)
    function publicView(acc) {
        if (!acc) return null;
        return {
            email: acc.email, name: acc.name, avatar: acc.avatar || null,
            details: acc.details || null, updates: acc.updates !== false,
            createdAt: acc.createdAt, tester: !!acc.tester
        };
    }

    function notify() {
        document.dispatchEvent(new CustomEvent('authchange'));
    }

    return {
        current: function() {
            const email = localStorage.getItem(SESSION_KEY);
            if (!email) return null;
            const acc = readAccounts()[email];
            if (!acc) { localStorage.removeItem(SESSION_KEY); return null; }
            return publicView(acc);
        },

        // returns { ok, message, field }
        signUp: async function(name, email, password) {
            name = String(name || '').trim();
            email = cleanEmail(email);
            if (name.length < 2) return { ok: false, field: 'name', message: 'Please enter your name.' };
            if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { ok: false, field: 'email', message: 'That email doesn’t look right.' };
            if (password.length < 8) return { ok: false, field: 'password', message: 'Use at least 8 characters.' };
            const list = readAccounts();
            if (list[email]) return { ok: false, field: 'email', message: 'There’s already an account with this email. Try logging in.' };
            const salt = randomHex(16);
            list[email] = {
                email: email, name: name.slice(0, 40), salt: salt, hash: await hashPassword(salt, password),
                avatar: null, details: null, updates: true, createdAt: new Date().toISOString()
            };
            writeAccounts(list);
            localStorage.setItem(SESSION_KEY, email);
            notify();
            return { ok: true };
        },

        logIn: async function(email, password) {
            email = cleanEmail(email);
            const acc = readAccounts()[email];
            // same message either way, so the form doesn't reveal which emails have accounts
            if (!acc || await hashPassword(acc.salt, password) !== acc.hash) {
                return { ok: false, field: 'password', message: 'Wrong email or password.' };
            }
            localStorage.setItem(SESSION_KEY, email);
            notify();
            return { ok: true };
        },

        logOut: function() {
            localStorage.removeItem(SESSION_KEY);
            notify();
        },

        // changes: any of { name, avatar, details, updates }
        update: function(changes) {
            const email = localStorage.getItem(SESSION_KEY);
            const list = readAccounts();
            const acc = list[email];
            if (!acc) return false;
            ['name', 'avatar', 'details', 'updates'].forEach(function(key) {
                if (key in changes) acc[key] = changes[key];
            });
            try {
                writeAccounts(list);
            } catch (err) {
                return false; // browser storage full (e.g. a very large photo)
            }
            notify();
            return true;
        }
    };
})();

// a picture file -> small square JPEG (256px), so it fits in browser storage
function makeAvatar(file) {
    return new Promise(function(resolve, reject) {
        if (!file || !/^image\//.test(file.type)) { reject(new Error('Please choose a picture file.')); return; }
        if (file.size > 15 * 1024 * 1024) { reject(new Error('That picture is too big (15 MB max).')); return; }
        const url = URL.createObjectURL(file);
        const img = new Image();
        img.onload = function() {
            const size = 256;
            const side = Math.min(img.naturalWidth, img.naturalHeight);
            const canvas = document.createElement('canvas');
            canvas.width = canvas.height = size;
            const ctx = canvas.getContext('2d');
            ctx.fillStyle = '#fff';
            ctx.fillRect(0, 0, size, size);
            ctx.drawImage(img, (img.naturalWidth - side) / 2, (img.naturalHeight - side) / 2, side, side, 0, 0, size, size);
            URL.revokeObjectURL(url);
            resolve(canvas.toDataURL('image/jpeg', 0.85));
        };
        img.onerror = function() { URL.revokeObjectURL(url); reject(new Error('Couldn’t open that picture.')); };
        img.src = url;
    });
}

// round picture, or the first letter of the name when there's no picture
function avatarNode(user, className) {
    if (user.avatar) {
        const img = document.createElement('img');
        img.className = className;
        img.src = user.avatar;
        img.alt = '';
        return img;
    }
    const span = document.createElement('span');
    span.className = className + ' avatar-letter';
    span.textContent = (user.name || user.email).trim().charAt(0).toUpperCase();
    span.setAttribute('aria-hidden', 'true');
    return span;
}

/* ---------- Header: the account button shows who's logged in ---------- */
(function() {
    const btn = document.getElementById('account-btn');
    if (!btn) return;
    const icon = btn.innerHTML; // the outline person icon

    function paint() {
        const user = Auth.current();
        btn.innerHTML = '';
        if (user) {
            btn.appendChild(avatarNode(user, 'header-avatar'));
            btn.classList.add('signed-in');
            btn.setAttribute('aria-label', 'My account (' + user.name + ')');
            btn.title = 'My account · ' + user.name;
        } else {
            btn.innerHTML = icon;
            btn.classList.remove('signed-in');
            btn.setAttribute('aria-label', 'Log in or sign up');
            btn.title = 'Log in / Sign up';
        }
    }
    paint();
    document.addEventListener('authchange', paint);
    // logged in or out in another tab
    window.addEventListener('storage', function(e) { if (e.key === 'plushies-session' || e.key === 'plushies-accounts') paint(); });
})();

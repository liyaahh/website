/* ---------- Search results page (search.html?q=...) ---------- */
const query = (new URLSearchParams(window.location.search).get('q') || '').trim();

// keep what was typed in the search bar
document.querySelector('.search-input').value = query;

const resultsGrid = document.getElementById('search-results');
const noResults = document.getElementById('no-results');
const summary = document.querySelector('#search-summary i');

if (!query) {
    document.title = 'Search | Plushies Paradise -`♡´-';
    summary.textContent = 'Type a plushie name or animal in the search bar above';
} else {
    document.title = query + ' | Search | Plushies Paradise -`♡´-';
    document.getElementById('search-heading').textContent = 'Results for “' + query + '” 𐙚';

    const results = searchPlushies(query);

    if (results.length === 0) {
        summary.textContent = '';
        document.getElementById('no-results-text').textContent =
            'Nothing matched “' + query + '”. Try another name or animal, like “bunny” or “frog”.';
        noResults.hidden = false;
    } else {
        summary.textContent = results.length + (results.length === 1 ? ' plushie' : ' plushies') + ' found';
        // pop the cards in on a fresh search, but not when coming Back
        const navType = (performance.getEntriesByType('navigation')[0] || {}).type;
        results.forEach(function(p) {
            resultsGrid.appendChild(buildProductCard(p, navType !== 'back_forward'));
        });
    }
}

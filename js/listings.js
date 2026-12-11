/* ============================================
   LISTINGS.JS — keeps listing statuses and the /listings grid in sync with /admin → Listings
   ============================================
   <span data-listing-status="979-saigon-cir">Coming Soon</span>  → text follows the admin's status switch
   <div data-listings-grid></div>                                  → cards for listings built from the admin
   If anything fails, the page keeps what's written in the HTML.
   ============================================ */
(function () {
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  function applyStatus(listings) {
    var byId = {};
    listings.forEach(function (l) { byId[l.id] = l; });
    document.querySelectorAll('[data-listing-status]').forEach(function (el) {
      var l = byId[el.getAttribute('data-listing-status')];
      if (!l) return;
      el.textContent = l.statusLabel;
      var host = el.closest('[data-status-host]') || el;
      host.setAttribute('data-status', l.status);
    });
    var page = document.body.getAttribute('data-listing-page');
    if (page && byId[page]) document.title = document.title.replace(/(Coming Soon|Active|Under Contract|Sold|Off Market)/, byId[page].statusLabel);
  }

  function card(l) {
    var media = l.video
      ? '<video src="' + esc(l.video) + '"' + (l.cover ? ' poster="' + esc(l.cover) + '"' : '') + ' muted autoplay loop playsinline preload="metadata"></video>'
      : (l.cover ? '<img src="' + esc(l.cover) + '" alt="' + esc(l.address) + '" loading="lazy">' : '');
    return '<a class="lmx-card" href="' + esc(l.url) + '">' +
      '<div class="lmx-media">' + media + '<span class="lsts-live" data-status="' + esc(l.status) + '"><i></i>' + esc(l.statusLabel) + '</span></div>' +
      '<div class="lmx-body"><h3>' + esc(l.address) + '</h3>' + (l.city ? '<p>' + esc(l.city) + '</p>' : '') +
      '<span class="lmx-link">View Listing <span aria-hidden="true">&rarr;</span></span></div></a>';
  }

  function renderGrid(listings) {
    var grid = document.querySelector('[data-listings-grid]');
    if (!grid) return;
    var extra = listings.filter(function (l) { return !l.page; });
    grid.innerHTML = extra.map(card).join('');
    grid.hidden = !extra.length;
  }

  function run(listings) {
    if (!Array.isArray(listings)) return;
    applyStatus(listings);
    renderGrid(listings);
  }

  function start() {
    fetch('/api/media')
      .then(function (r) { return r.ok ? r.json() : {}; })
      .then(function (d) { run(d && d.listings); })
      .catch(function () {});
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();

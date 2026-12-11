/* ============================================
   SHARE.JS — "Share" buttons on listing pages
   ============================================
   <button data-share>Share</button>
   Phones: opens the phone's own share sheet (iMessage, Instagram, WhatsApp, AirDrop…).
   Computers (or phones without a share sheet): a small menu with Copy link, Text, Email,
   WhatsApp, Facebook, LinkedIn and X.
   Always shares the jamilrealty.com address, never a test/preview link.
   ============================================ */
(function () {
  var btns = document.querySelectorAll('[data-share]');
  if (!btns.length) return;

  var url = 'https://jamilrealty.com' + location.pathname.replace(/\.html$/, '');
  var h1 = document.querySelector('h1');
  var name = (h1 ? h1.textContent.trim() : document.title.split('|')[0].trim());
  var city = (document.querySelector('.lst-address') || {}).textContent || '';
  var title = name + (city ? ', ' + city.trim() : '');
  var text = 'Take a look at ' + title + ' from Jamil Realty';
  var touch = window.matchMedia('(hover: none) and (pointer: coarse)').matches;

  var ICON = {
    link: '<path d="M10 14a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1 1"/><path d="M14 10a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l1-1"/>',
    sms: '<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>',
    wa: '<path d="M20.5 11.6a8.5 8.5 0 0 1-12.6 7.4L3.5 20.5l1.5-4.3a8.5 8.5 0 1 1 15.5-4.6z"/><path d="M9 8.5c0 3.6 2.9 6.5 6.5 6.5l1-1.6-2-1-1 1a4.5 4.5 0 0 1-2.4-2.4l1-1-1-2z"/>',
    fb: '<path d="M14 8h2.5V4.5H14A4 4 0 0 0 10 8.5V11H7.5v3.5H10V21h3.5v-6.5H16l.5-3.5h-3V9a1 1 0 0 1 1-1z"/>',
    li: '<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M8 10v7M8 7v.01M12 17v-4a2 2 0 0 1 4 0v4M12 10v7"/>',
    x: '<path d="M4 4l16 16M20 4L4 20"/>',
  };
  var e = encodeURIComponent;
  var OPTIONS = [
    { id: 'copy', label: 'Copy link', icon: 'link' },
    { id: 'sms', label: 'Text message', icon: 'sms', href: 'sms:?&body=' + e(text + ' ' + url) },
    { id: 'mail', label: 'Email', icon: 'mail', href: 'mailto:?subject=' + e(title) + '&body=' + e(text + '\n\n' + url) },
    { id: 'wa', label: 'WhatsApp', icon: 'wa', href: 'https://wa.me/?text=' + e(text + ' ' + url) },
    { id: 'fb', label: 'Facebook', icon: 'fb', href: 'https://www.facebook.com/sharer/sharer.php?u=' + e(url) },
    { id: 'li', label: 'LinkedIn', icon: 'li', href: 'https://www.linkedin.com/sharing/share-offsite/?url=' + e(url) },
    { id: 'x', label: 'X', icon: 'x', href: 'https://twitter.com/intent/tweet?text=' + e(text) + '&url=' + e(url) },
  ];

  var menu = document.createElement('div');
  menu.className = 'jr-share';
  menu.setAttribute('role', 'dialog');
  menu.setAttribute('aria-label', 'Share this listing');
  menu.hidden = true;
  menu.innerHTML = '<div class="jr-share-head"><b>Share this home</b><button type="button" class="jr-share-x" aria-label="Close">&times;</button></div>' +
    '<div class="jr-share-url"><span>' + url.replace('https://', '') + '</span></div>' +
    '<div class="jr-share-list">' + OPTIONS.map(function (o) {
      var inner = '<svg viewBox="0 0 24 24" aria-hidden="true">' + ICON[o.icon] + '</svg><span>' + o.label + '</span>';
      return o.href
        ? '<a href="' + o.href + '" data-opt="' + o.id + '"' + (/^https/.test(o.href) ? ' target="_blank" rel="noopener"' : '') + '>' + inner + '</a>'
        : '<button type="button" data-opt="' + o.id + '">' + inner + '</button>';
    }).join('') + '</div>';
  document.body.appendChild(menu);
  var shade = document.createElement('div');
  shade.className = 'jr-share-shade'; shade.hidden = true;
  document.body.appendChild(shade);

  var opener = null;
  function place(btn) {
    if (window.innerWidth <= 640) { menu.classList.add('sheet'); return; }
    menu.classList.remove('sheet');
    var r = btn.getBoundingClientRect(), w = menu.offsetWidth, hgt = menu.offsetHeight;
    var left = Math.min(Math.max(12, r.left + r.width / 2 - w / 2), window.innerWidth - w - 12);
    var top = r.bottom + 10;
    if (top + hgt > window.innerHeight - 12) top = Math.max(12, r.top - hgt - 10);
    menu.style.left = left + 'px'; menu.style.top = top + 'px';
  }
  function open(btn) {
    opener = btn; menu.hidden = false; shade.hidden = false; place(btn);
    requestAnimationFrame(function () { menu.classList.add('on'); shade.classList.add('on'); });
    btn.setAttribute('aria-expanded', 'true');
  }
  function close() {
    menu.classList.remove('on'); shade.classList.remove('on');
    if (opener) opener.setAttribute('aria-expanded', 'false');
    setTimeout(function () { menu.hidden = true; shade.hidden = true; }, 180);
  }
  function copied(el) {
    var span = el.querySelector('span'), was = span.textContent;
    span.textContent = 'Link copied ✓'; el.classList.add('done');
    setTimeout(function () { span.textContent = was; el.classList.remove('done'); }, 1800);
  }
  function copy(el) {
    var done = function () { copied(el); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url).then(done, fallback); else fallback();
    function fallback() { var t = document.createElement('textarea'); t.value = url; document.body.appendChild(t); t.select(); try { document.execCommand('copy'); } catch (x) {} t.remove(); done(); }
  }

  btns.forEach(function (b) {
    b.setAttribute('aria-haspopup', 'dialog'); b.setAttribute('aria-expanded', 'false');
    b.addEventListener('click', function (ev) {
      ev.preventDefault();
      if (touch && navigator.share) { navigator.share({ title: title, text: text, url: url }).catch(function () {}); return; }
      if (!menu.hidden && opener === b) close(); else open(b);
    });
  });
  menu.addEventListener('click', function (ev) {
    if (ev.target.closest('.jr-share-x')) return close();
    var o = ev.target.closest('[data-opt]'); if (!o) return;
    if (o.getAttribute('data-opt') === 'copy') { copy(o); return; }
    setTimeout(close, 150);
  });
  shade.addEventListener('click', close);
  document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape' && !menu.hidden) close(); });
  window.addEventListener('resize', function () { if (!menu.hidden && opener) place(opener); });
  window.addEventListener('scroll', function () { if (!menu.hidden && !menu.classList.contains('sheet')) close(); }, { passive: true });
})();

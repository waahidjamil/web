/* ============================================
   SLOTS.JS — swaps in photos/videos chosen in /admin
   ============================================
   Any element with data-slot="some-id" can be changed from jamilrealty.com/admin.
   <img data-slot="headshot-waahid" ...>                → src is replaced
   <div data-slot="home-hero" data-slot-mode="bg">     → background replaced
   If a video is chosen, it plays muted on a loop in the same spot.
   If anything fails, the page keeps its original images.
   Load this in <head> (not deferred) so images don't flash.
   ============================================ */
(function () {
  var CACHE_KEY = 'jr-slots-v1';
  var root = document.documentElement;

  var style = document.createElement('style');
  style.textContent =
    'html.slots-pending img[data-slot]{visibility:hidden}' +
    'html.slots-pending [data-slot-mode="bg"]{background-image:none!important}' +
    '[data-slot-mode="bg"].slot-has-video{isolation:isolate;background-image:none!important}' +
    '.slot-bg-video{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;z-index:-1;pointer-events:none}' +
    'video.slot-video{display:block;object-fit:cover}';
  document.head.appendChild(style);

  var cached = null;
  try { cached = JSON.parse(sessionStorage.getItem(CACHE_KEY) || 'null'); } catch (e) {}

  // First visit this session: hide swappable images briefly until we know what goes there.
  if (!cached) root.classList.add('slots-pending');

  function makeVideo(url, className) {
    var v = document.createElement('video');
    v.src = url;
    v.muted = true; v.autoplay = true; v.loop = true; v.playsInline = true;
    v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.setAttribute('preload', 'metadata');
    if (className) v.className = className;
    return v;
  }

  function apply(slots) {
    slots = slots || {};
    var els = document.querySelectorAll('[data-slot]');
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      var choice = slots[el.getAttribute('data-slot')];
      var bg = el.getAttribute('data-slot-mode') === 'bg';

      if (bg) {
        var old = el.querySelector(':scope > .slot-bg-video');
        if (!choice) {
          if (old) old.remove();
          el.classList.remove('slot-has-video');
          el.style.backgroundImage = '';
        } else if (choice.type === 'video') {
          if (!old || old.getAttribute('src') !== choice.url) {
            if (old) old.remove();
            el.insertBefore(makeVideo(choice.url, 'slot-bg-video'), el.firstChild);
          }
          el.classList.add('slot-has-video');
        } else {
          if (old) old.remove();
          el.classList.remove('slot-has-video');
          el.style.backgroundImage = 'url("' + choice.url + '")';
        }
        continue;
      }

      if (el.tagName === 'IMG') {
        if (!el.hasAttribute('data-slot-default')) el.setAttribute('data-slot-default', el.getAttribute('src'));
        if (!choice) {
          el.src = el.getAttribute('data-slot-default');
        } else if (choice.type === 'video') {
          var vid = makeVideo(choice.url, (el.className ? el.className + ' ' : '') + 'slot-video');
          vid.setAttribute('data-slot', el.getAttribute('data-slot'));
          vid.setAttribute('aria-label', el.alt || '');
          vid.style.cssText = el.style.cssText;
          vid.style.width = vid.style.width || '100%';
          vid.style.height = vid.style.height || '100%';
          vid._slotImg = el;
          el.replaceWith(vid);
        } else if (el.getAttribute('src') !== choice.url) {
          el.src = choice.url;
        }
      } else if (el.tagName === 'VIDEO' && el._slotImg) {
        // A spot that was showing a video
        if (!choice || choice.type !== 'video') {
          var img = el._slotImg;
          el.replaceWith(img);
          img.src = choice ? choice.url : img.getAttribute('data-slot-default');
        } else if (el.getAttribute('src') !== choice.url) {
          el.src = choice.url;
        }
      }
    }
  }

  var domReady = new Promise(function (resolve) {
    if (document.readyState !== 'loading') resolve();
    else document.addEventListener('DOMContentLoaded', resolve);
  });

  function reveal() { root.classList.remove('slots-pending'); }

  if (cached) domReady.then(function () { apply(cached); });

  // Safety net: never keep images hidden for long.
  var timer = setTimeout(function () { domReady.then(reveal); }, 1200);

  fetch('/api/media', { credentials: 'omit' })
    .then(function (r) { return r.ok ? r.json() : { slots: {} }; })
    .then(function (data) {
      var slots = (data && data.slots) || {};
      try { sessionStorage.setItem(CACHE_KEY, JSON.stringify(slots)); } catch (e) {}
      return domReady.then(function () { apply(slots); });
    })
    .catch(function () {})
    .then(function () { clearTimeout(timer); domReady.then(reveal); });
})();

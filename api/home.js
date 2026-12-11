import { readFileSync } from 'node:fs';
import { readConfig } from '../lib/store.js';
import { statusLabel } from '../lib/listings.js';

// Public: /homes/<id> → a listing page built from lib/property-template.html and the
// listing's details in /admin → Listings. Rendered on the server so share previews
// (iMessage, Instagram, Facebook) show the right title and photo.
const TEMPLATE = readFileSync(new URL('../lib/property-template.html', import.meta.url), 'utf8');
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const PLAY = '<svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>';

function hero(l) {
  const sold = l.status === 'sold';
  return `  <section class="lst-hero" style="background-image:url('${esc(l.cover)}')">
${l.video ? `    <video class="lst-hero-bgvideo" src="${esc(l.video)}"${l.cover ? ` poster="${esc(l.cover)}"` : ''} muted autoplay loop playsinline preload="metadata" aria-hidden="true"></video>\n` : ''}    <div class="container">
      <div class="lst-tag" data-listing-status="${esc(l.id)}">${esc(statusLabel(l.status))}</div>
      <h1>${esc(l.address)}</h1>
      ${l.city ? `<div class="lst-address">${esc(l.city)}</div>` : ''}
      ${sold ? '' : '<div class="lst-price lst-price-request">Price Upon Request</div>'}
      <div class="lst-actions">
        <a href="#request" class="lst-btn gold">${sold ? 'Get in Touch' : 'Request Price &amp; Details'}</a>
        ${l.films.length ? `<a href="#film" class="lst-btn">${PLAY}Watch the Film</a>` : ''}
        <button type="button" class="lst-btn lst-share-btn" data-share><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12"/><path d="M7 8l5-5 5 5"/><path d="M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6"/></svg>Share</button>
      </div>
    </div>
  </section>`;
}

function intro(l) {
  if (!l.headline && !l.description) return '';
  const paras = l.description.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean).map((p) => `<p>${esc(p).replace(/\n/g, '<br>')}</p>`).join('\n        ');
  return `  <section class="lst-intro">
    <div class="container">
      <div class="lst-label">The Residence</div>
      ${l.headline ? `<h2>${esc(l.headline)}</h2>` : ''}
      ${paras ? `<div class="lst-intro-text">\n        ${paras}\n      </div>` : ''}
    </div>
  </section>`;
}

function films(l) {
  if (!l.films.length) return '';
  const many = l.films.length > 1;
  const slides = l.films.map((u, i) => `              <div class="lst-slide${i ? '' : ' is-active'}" data-title="${many ? `Film ${i + 1} of ${l.films.length}` : 'The Tour'}" data-sub="Tap to play · Sound on">
                <video class="lst-slide-video" src="${esc(u)}#t=0.1" loop playsinline preload="metadata"></video>
                <button type="button" class="lst-tap" aria-label="Play or pause"><span>${PLAY}</span></button>
              </div>`).join('\n');
  return `  <section class="lst-films" id="film">
    <div class="container">
      <div class="lst-films-head">
        <div>
          <div class="lst-label">The Film</div>
          <h2>See it in <em>motion.</em></h2>
        </div>
        <p class="lst-sub">Press play, turn the sound up, and take the tour.</p>
      </div>
      <div class="lst-film-grid lst-film-grid-single">
        <div>
          <div class="lst-film tall lst-iphone${many ? '' : ' lst-single'}" data-carousel>
            <div class="lst-screen">
${slides}
            </div>
            <span class="lst-notch" aria-hidden="true"></span>
            <span class="lst-homebar" aria-hidden="true"></span>
            <span class="lst-side-btn lst-side-l1" aria-hidden="true"></span>
            <span class="lst-side-btn lst-side-l2" aria-hidden="true"></span>
            <span class="lst-side-btn lst-side-r" aria-hidden="true"></span>
            <button type="button" class="lst-phone-arrow prev" aria-label="Previous video"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button>
            <button type="button" class="lst-phone-arrow next" aria-label="Next video"><svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg></button>
            <div class="lst-dots" aria-hidden="true">${l.films.map((_, i) => `<i${i ? '' : ' class="on"'}></i>`).join('')}</div>
          </div>
          <div class="lst-film-cap lst-film-cap-tall"><span class="lst-cap-ico" aria-hidden="true">${PLAY}</span><span><b>${many ? `Film 1 of ${l.films.length}` : 'The Tour'}</b><i>Tap to play · Sound on</i></span></div>
        </div>
      </div>
    </div>
  </section>`;
}

function gallery(l) {
  const n = l.photos.length;
  if (!n) return '';
  const tiles = l.photos.map((u, i) => `          <button type="button" data-i="${i}" aria-label="Open photo ${i + 1} of ${n}"><img src="${esc(u)}" alt="${esc(l.address)} — photo ${i + 1}" loading="lazy"></button>`).join('\n');
  return `  <section class="lst-gallery" id="gallery">
    <div class="container">
      <div class="lst-label">Gallery</div>
      <h2>Every <em>detail.</em></h2>
      <p class="lst-sub">Swipe through the home, or tap any photo for full screen.</p>
      <div class="lst-slider" data-gallery>
        <div class="lst-track">
${tiles}
        </div>
        <button type="button" class="lst-gal-arrow prev" aria-label="Previous photo"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button>
        <button type="button" class="lst-gal-arrow next" aria-label="Next photo"><svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg></button>
      </div>
      <div class="lst-gal-bar">
        <span class="lst-gal-count"><b>1</b> / ${n}</span>
        <div class="lst-gal-btns"><button type="button" class="lst-gal-all lst-gal-share" data-share><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12"/><path d="M7 8l5-5 5 5"/><path d="M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6"/></svg><span>Share</span></button><button type="button" class="lst-gal-all">View all photos</button></div>
      </div>
    </div>
  </section>`;
}

export function renderListing(l) {
  const place = [l.address, l.city].filter(Boolean).join(', ');
  const label = statusLabel(l.status);
  const title = `${label}: ${place}`;
  const desc = (l.headline ? l.headline + '. ' : '') + `${place}. Watch the film and tour the gallery. Private showings by appointment with Jamil Realty.`;
  const photo = l.cover || l.photos[0] || '';
  const og = photo.startsWith('/') ? `https://jamilrealty.com${photo}` : photo;
  const bg = photo
    ? `background: linear-gradient(180deg, rgba(14, 29, 58, .80) 0%, rgba(14, 29, 58, .90) 45%, rgba(14, 29, 58, .96) 100%), url('${esc(photo)}') center top / cover no-repeat, var(--color-navy);`
    : 'background: var(--color-navy);';
  const figure = photo
    ? `<figure class="lst-request-photo">
          <img src="${esc(photo)}" alt="${esc(l.address)}" loading="lazy">
          <figcaption><span>${esc(l.address)}</span><i>${esc(l.city.replace(/\s+\d{5}(-\d{4})?$/, ''))}</i></figcaption>
        </figure>`
    : '';
  const map = {
    TITLE: esc(title), DESC: esc(desc), OG_IMAGE: esc(og), ADDRESS: esc(l.address), PROPERTY: esc(place),
    HERO: hero(l), INTRO: intro(l), FILMS: films(l), GALLERY: gallery(l), REQUEST_BG: bg, REQUEST_PHOTO: figure,
  };
  return TEMPLATE.replace(/\{\{([A-Z_]+)\}\}/g, (m, k) => (k in map ? map[k] : m));
}

export default async function handler(req, res) {
  const id = String(req.query.id || '').toLowerCase();
  let listing = null;
  try {
    const { listings } = await readConfig();
    listing = listings.find((l) => l.id === id && l.visible);
  } catch (err) {
    console.error('listing page error', err);
  }
  if (listing && listing.page) { res.setHeader('Location', listing.page); return res.status(302).end(); }
  if (!listing) { res.setHeader('Location', '/listings'); res.setHeader('Cache-Control', 'no-store'); return res.status(302).end(); }
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=30, stale-while-revalidate=300');
  res.status(200).send(renderListing(listing));
}

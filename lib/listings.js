// Listings managed from /admin → Listings.
// A listing with `page` set has its own hand-built page (e.g. /979-saigon-cir); everything else
// gets an automatic page at /homes/<id> built from lib/property-template.html.
// There is deliberately no price field: prices stay off the website.

export const STATUSES = [
  { id: 'coming-soon', label: 'Coming Soon' },
  { id: 'active', label: 'Active' },
  { id: 'under-contract', label: 'Under Contract' },
  { id: 'sold', label: 'Sold' },
  { id: 'off-market', label: 'Off Market' },
];
export const statusLabel = (id) => (STATUSES.find((s) => s.id === id) || STATUSES[0]).label;

const BLOB_MEDIA = /^https:\/\/[a-z0-9]+\.public\.blob\.vercel-storage\.com\/media\/[^\s"'<>]+$/;
const SITE_MEDIA = /^\/media\/[A-Za-z0-9/_.-]+$/;
const okUrl = (u) => typeof u === 'string' && (BLOB_MEDIA.test(u) || SITE_MEDIA.test(u));
const text = (v, n) => String(v ?? '').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, '').trim().slice(0, n);

export const slugify = (s) => String(s || '').toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60);

export const DEFAULT_LISTINGS = [
  {
    id: '979-saigon-cir',
    address: '979 Saigon Circle',
    city: 'McLean, Virginia 22102',
    status: 'coming-soon',
    headline: 'A modern estate in McLean',
    description: '',
    cover: 'https://ewtzxlmqwb1bdpdp.public.blob.vercel-storage.com/media/1-web-or-mls-asc_21_1-qVZwymoYSyymCqzmVoYqBUaRrBOcRF.jpg',
    video: '/media/saigon/saigon-featured.mp4',
    photos: [],
    films: [],
    page: '/979-saigon-cir',
    visible: true,
  },
];

// Clean whatever the admin sends before it is saved.
export function cleanListing(input, existingIds = []) {
  const l = input || {};
  const address = text(l.address, 120);
  if (!address) throw new Error('Address is required');
  let id = slugify(l.id || address);
  if (!id) throw new Error('Address is required');
  if (!l.id) { let n = 2, base = id; while (existingIds.includes(id)) id = `${base}-${n++}`; }
  const status = STATUSES.some((s) => s.id === l.status) ? l.status : 'coming-soon';
  const urls = (a, max) => (Array.isArray(a) ? a : []).filter(okUrl).slice(0, max);
  const page = typeof l.page === 'string' && /^\/[a-z0-9-]+$/.test(l.page) ? l.page : '';
  return {
    id,
    address,
    city: text(l.city, 120),
    status,
    headline: text(l.headline, 140),
    description: text(l.description, 3000),
    cover: okUrl(l.cover) ? l.cover : '',
    video: okUrl(l.video) ? l.video : '',
    photos: urls(l.photos, 80),
    films: urls(l.films, 12),
    page,
    visible: l.visible !== false,
  };
}

export const listingUrl = (l) => l.page || `/homes/${l.id}`;

// What visitors' browsers get (no admin-only details).
export const publicListings = (listings) =>
  (listings || []).filter((l) => l.visible).map((l) => ({ ...l, url: listingUrl(l), statusLabel: statusLabel(l.status) }));

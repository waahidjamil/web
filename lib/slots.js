// Every spot on the site whose photo/video can be swapped from /admin.
// To add a new spot: add an entry here, then put data-slot="<id>" on the
// <img> (or data-slot="<id>" data-slot-mode="bg" on a background element).

export const SLOTS = [
  // ----- Homepage -----
  { id: 'home-hero', group: 'Homepage', label: 'Hero background', where: 'Homepage, top of page',
    default: '/images/homepage img.webp', accepts: ['image', 'video'] },
  { id: 'home-sold-leesburg', group: 'Homepage', label: 'Sold: Leesburg Estate', where: 'Homepage, sold properties carousel',
    default: '/images/Leesburg Front.webp', accepts: ['image', 'video'] },
  { id: 'home-sold-greatfalls-residence', group: 'Homepage', label: 'Sold: Great Falls Residence', where: 'Homepage, sold properties carousel',
    default: '/images/855 Front.webp', accepts: ['image', 'video'] },
  { id: 'home-sold-greatfalls-estate', group: 'Homepage', label: 'Sold: Great Falls Estate', where: 'Homepage, sold properties carousel',
    default: '/images/gf img.webp', accepts: ['image', 'video'] },
  { id: 'home-portfolio-georgetown', group: 'Homepage', label: 'Featured Marketing: Georgetown Estate', where: 'Homepage, sold properties carousel',
    default: 'https://ewtzxlmqwb1bdpdp.public.blob.vercel-storage.com/media/7-web-or-mls-dsc04749-qbegJOZ0HhOGkXgwPCoxWmVM8Sw8EP.jpg', accepts: ['image', 'video'] },
  { id: 'home-sold-vienna', group: 'Homepage', label: 'Sold: Vienna Residence', where: 'Homepage, sold properties carousel',
    default: '/images/viena.webp', accepts: ['image', 'video'] },

  // ----- Team photos (used on several pages) -----
  { id: 'headshot-waahid', group: 'Team photos', label: 'Waahid headshot', where: 'Homepage, About, Waahid page, Open House',
    default: '/images/Waahid Headshot.webp', accepts: ['image'] },
  { id: 'headshot-saad', group: 'Team photos', label: 'Saad headshot', where: 'Homepage, About, Saad page',
    default: '/images/Saad Headshot.webp', accepts: ['image'] },
  { id: 'headshot-arslan', group: 'Team photos', label: 'Arslan headshot', where: 'Homepage, About, Arslan page, Financing',
    default: '/images/Arslan 2.webp', accepts: ['image'] },
  { id: 'about-story-photo', group: 'Team photos', label: 'Brothers group photo', where: 'About page, "Our story" section',
    default: '/images/JB Trio.webp', accepts: ['image', 'video'] },

  // ----- Other pages -----
  { id: 'financing-lender-photo', group: 'Other pages', label: 'Lender photo (Ken Byrne)', where: 'Financing page',
    default: '/images/ken-byrne.webp', accepts: ['image'] },
  { id: 'openhouse-property', group: 'Other pages', label: 'Open house property background', where: 'Open House page, left side',
    default: '/images/pembrook.webp', accepts: ['image', 'video'] },

  // ----- Award badges (Homepage + About marquees) -----
  ...[1, 2, 3, 4, 5, 6].map((n) => ({
    id: `award-badge-${n}`, group: 'Award badges', label: `Award badge ${n}`, where: 'Homepage + About, awards strip',
    default: `/images/${n}.png`, accepts: ['image'],
  })),
];

// Pages each spot appears on (linked from /admin so you can jump straight to it).
const H = { label: 'Homepage', path: '/' }, A = { label: 'About', path: '/about' }, L = { label: 'Featured Listings', path: '/listings' };
const PAGES = {
  'home-hero': [H],
  'home-portfolio-georgetown': [H, L],
  'home-sold-leesburg': [H, L], 'home-sold-greatfalls-residence': [H, L], 'home-sold-greatfalls-estate': [H, L], 'home-sold-vienna': [H, L],
  'headshot-waahid': [H, A, { label: 'Waahid page', path: '/waahid-jamil' }, { label: 'Open House', path: '/openhouse' }],
  'headshot-saad': [H, A, { label: 'Saad page', path: '/saad-jamil' }],
  'headshot-arslan': [H, A, { label: 'Arslan page', path: '/arslan-jamil' }, { label: 'Financing', path: '/financing' }],
  'about-story-photo': [A],
  'financing-lender-photo': [{ label: 'Financing', path: '/financing' }],
  'openhouse-property': [{ label: 'Open House', path: '/openhouse' }],
};
for (const s of SLOTS) s.pages = PAGES[s.id] || (s.id.startsWith('award-badge') ? [H, A] : []);

export const SLOT_IDS = new Set(SLOTS.map((s) => s.id));

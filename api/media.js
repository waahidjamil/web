import { readPublic } from '../lib/store.js';

// Public: which uploaded photo/video goes in each spot (js/slots.js) and the listings (js/listings.js).
export default async function handler(req, res) {
  try {
    const { slots, listings } = await readPublic();
    res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=60, stale-while-revalidate=600');
    res.status(200).json({ slots, listings });
  } catch (err) {
    // Never break the site: with no data, pages just show their built-in images.
    console.error('media manifest error', err);
    res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=10');
    res.status(200).json({ slots: {} });
  }
}

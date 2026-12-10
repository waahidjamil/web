import { readPublicSlots } from '../lib/store.js';

// Public: which uploaded photo/video goes in each spot. Read by js/slots.js on every page.
export default async function handler(req, res) {
  try {
    const slots = await readPublicSlots();
    res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=60, stale-while-revalidate=600');
    res.status(200).json({ slots });
  } catch (err) {
    // Never break the site: with no data, pages just show their built-in images.
    console.error('media manifest error', err);
    res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=10');
    res.status(200).json({ slots: {} });
  }
}

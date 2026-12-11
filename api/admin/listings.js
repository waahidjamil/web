import { requireAdmin, readJson } from '../../lib/auth.js';
import { readConfig, writeConfig } from '../../lib/store.js';
import { cleanListing, STATUSES } from '../../lib/listings.js';

// POST   { listing }            → add or update (matched by id; no id = new)
// POST   { id, status }         → just switch the status
// POST   { order: [ids] }       → reorder
// DELETE { id }                 → remove the listing (its photos stay in the library)
export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (!requireAdmin(req, res)) return;
  let body;
  try { body = await readJson(req); } catch { return res.status(400).json({ error: 'Bad request' }); }
  const c = await readConfig();
  const list = c.listings;

  try {
    if (req.method === 'POST' && body.order) {
      const order = body.order.map(String);
      list.sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id));
    } else if (req.method === 'POST' && body.id && body.status && !body.listing) {
      const l = list.find((x) => x.id === body.id);
      if (!l) return res.status(404).json({ error: 'Listing not found' });
      if (!STATUSES.some((s) => s.id === body.status)) return res.status(400).json({ error: 'Unknown status' });
      l.status = body.status;
    } else if (req.method === 'POST' && body.listing) {
      const incoming = body.listing;
      const idx = incoming.id ? list.findIndex((x) => x.id === incoming.id) : -1;
      if (incoming.id && idx < 0) return res.status(404).json({ error: 'Listing not found' });
      // A listing's own hand-built page can't be changed from here.
      if (idx >= 0) incoming.page = list[idx].page;
      else delete incoming.page;
      const clean = cleanListing(incoming, list.map((x) => x.id));
      if (idx >= 0) list[idx] = clean; else list.unshift(clean);
    } else if (req.method === 'DELETE' && body.id) {
      const l = list.find((x) => x.id === body.id);
      if (!l) return res.status(404).json({ error: 'Listing not found' });
      if (l.page) return res.status(400).json({ error: 'This listing has its own custom page. Hide it instead of deleting it.' });
      c.listings = list.filter((x) => x.id !== body.id);
    } else {
      return res.status(400).json({ error: 'Bad request' });
    }
  } catch (err) {
    return res.status(400).json({ error: err.message });
  }
  await writeConfig(c);
  res.status(200).json({ listings: c.listings });
}

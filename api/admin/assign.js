import { requireAdmin, readJson } from '../../lib/auth.js';
import { readSlots, writeSlots, typeFromPath } from '../../lib/store.js';
import { SLOTS } from '../../lib/slots.js';

// POST { slot, url }  → show that file in that spot.  url: null → back to the original.
export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (!requireAdmin(req, res)) return;
  if (req.method !== 'POST') return res.status(405).end();

  const { slot, url } = await readJson(req);
  const def = SLOTS.find((s) => s.id === slot);
  if (!def) return res.status(400).json({ error: 'Unknown spot' });

  const slots = await readSlots();
  if (url === null) {
    delete slots[slot];
  } else {
    if (!/^https:\/\/[a-z0-9]+\.public\.blob\.vercel-storage\.com\/media\//.test(String(url))) {
      return res.status(400).json({ error: 'That file is not in the library' });
    }
    const type = typeFromPath(new URL(url).pathname);
    if (!def.accepts.includes(type)) {
      return res.status(400).json({ error: `This spot only takes ${def.accepts.join(' or ')}` });
    }
    slots[slot] = { url, type };
  }
  await writeSlots(slots);
  res.status(200).json({ assignments: slots });
}

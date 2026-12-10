import { requireAdmin, readJson } from '../../lib/auth.js';
import { readManifest, writeManifest } from '../../lib/store.js';
import { SLOTS } from '../../lib/slots.js';

// POST { slot, url }  → show that file in that spot.  url: null → back to the original.
export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (!requireAdmin(req, res)) return;
  if (req.method !== 'POST') return res.status(405).end();

  const { slot, url } = await readJson(req);
  const def = SLOTS.find((s) => s.id === slot);
  if (!def) return res.status(400).json({ error: 'Unknown spot' });

  const manifest = await readManifest({ fresh: true });
  if (url === null) {
    delete manifest.slots[slot];
  } else {
    const item = manifest.media.find((m) => m.url === url);
    if (!item) return res.status(400).json({ error: 'That file is not in the library' });
    if (!def.accepts.includes(item.type)) {
      return res.status(400).json({ error: `This spot only takes ${def.accepts.join(' or ')}` });
    }
    manifest.slots[slot] = { url: item.url, type: item.type };
  }
  await writeManifest(manifest);
  res.status(200).json({ assignments: manifest.slots });
}

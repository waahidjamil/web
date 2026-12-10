import { requireAdmin, readJson } from '../../lib/auth.js';
import { readSlots, writeSlots, listMedia, deleteMedia } from '../../lib/store.js';

// GET/POST: the current library (POST is called right after an upload).
// DELETE { url }: remove a file and send any spot using it back to its original.
export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (!requireAdmin(req, res)) return;

  if (req.method === 'GET' || req.method === 'POST') {
    return res.status(200).json({ media: await listMedia() });
  }

  if (req.method === 'DELETE') {
    const { url } = await readJson(req);
    if (!url || !/\.blob\.vercel-storage\.com\/media\//.test(url)) {
      return res.status(400).json({ error: 'Invalid file' });
    }
    const slots = await readSlots();
    let changed = false;
    for (const [slot, value] of Object.entries(slots)) {
      if (value.url === url) { delete slots[slot]; changed = true; }
    }
    if (changed) await writeSlots(slots);
    await deleteMedia(url);
    const media = (await listMedia()).filter((m) => m.url !== url); // listing can lag a moment
    return res.status(200).json({ media, assignments: slots });
  }

  res.status(405).end();
}

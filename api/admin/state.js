import { requireAdmin } from '../../lib/auth.js';
import { readManifest } from '../../lib/store.js';
import { SLOTS } from '../../lib/slots.js';

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (!requireAdmin(req, res)) return;
  try {
    const manifest = await readManifest({ fresh: true });
    res.status(200).json({ slotList: SLOTS, assignments: manifest.slots, media: manifest.media });
  } catch (err) {
    res.status(500).json({ error: 'Could not reach Vercel Blob storage: ' + err.message });
  }
}

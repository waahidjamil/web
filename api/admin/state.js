import { requireAdmin } from '../../lib/auth.js';
import { readSlots, listMedia } from '../../lib/store.js';
import { SLOTS } from '../../lib/slots.js';

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (!requireAdmin(req, res)) return;
  try {
    const [assignments, media] = await Promise.all([readSlots(), listMedia()]);
    res.status(200).json({ slotList: SLOTS, assignments, media });
  } catch (err) {
    res.status(500).json({ error: 'Could not reach Vercel Blob storage: ' + err.message });
  }
}

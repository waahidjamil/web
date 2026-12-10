import { requireAdmin } from '../../lib/auth.js';
import { readConfig, listMedia } from '../../lib/store.js';
import { SLOTS } from '../../lib/slots.js';

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (!requireAdmin(req, res)) return;
  try {
    const [config, media] = await Promise.all([readConfig(), listMedia()]);
    res.status(200).json({ slotList: SLOTS, assignments: config.slots, folders: config.folders, folderList: config.folderList, media });
  } catch (err) {
    res.status(500).json({ error: 'Could not reach Vercel Blob storage: ' + err.message });
  }
}

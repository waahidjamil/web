import { requireAdmin, readJson } from '../../lib/auth.js';
import { readConfig, writeConfig, listMedia, deleteMedia } from '../../lib/store.js';

// GET/POST: the current library (POST is called right after an upload).
// DELETE { url }: remove a file and send any spot using it back to its original.
export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (!requireAdmin(req, res)) return;

  if (req.method === 'GET' || req.method === 'POST') {
    return res.status(200).json({ media: await listMedia() });
  }

  if (req.method === 'DELETE') {
    const body = await readJson(req);
    const urls = (body.urls || [body.url]).filter(Boolean).slice(0, 200);
    if (!urls.length || !urls.every((u) => /\.blob\.vercel-storage\.com\/media\//.test(u))) {
      return res.status(400).json({ error: 'Invalid file' });
    }
    const c = await readConfig();
    for (const [slot, value] of Object.entries(c.slots)) if (urls.includes(value.url)) delete c.slots[slot];
    for (const u of urls) delete c.folders[u];
    // Take deleted files out of any listing that used them.
    for (const l of c.listings || []) {
      l.photos = (l.photos || []).filter((u) => !urls.includes(u));
      l.films = (l.films || []).filter((u) => !urls.includes(u));
      if (urls.includes(l.cover)) l.cover = '';
      if (urls.includes(l.video)) l.video = '';
    }
    await writeConfig(c);
    await Promise.all(urls.map((u) => deleteMedia(u).catch(() => {})));
    const media = (await listMedia()).filter((m) => !urls.includes(m.url)); // listing can lag a moment
    return res.status(200).json({ media, assignments: c.slots, folders: c.folders, folderList: c.folderList, listings: c.listings });
  }

  res.status(405).end();
}

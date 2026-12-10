import { del } from '@vercel/blob';
import { requireAdmin, readJson } from '../../lib/auth.js';
import { readManifest, writeManifest, mediaType } from '../../lib/store.js';

// POST: add a just-uploaded file to the library.  DELETE: remove a file everywhere.
export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (!requireAdmin(req, res)) return;
  const body = await readJson(req);
  const manifest = await readManifest({ fresh: true });

  if (req.method === 'POST') {
    const { url, pathname, contentType, size, name, width, height } = body;
    if (!url || !String(url).includes('.blob.vercel-storage.com/')) {
      return res.status(400).json({ error: 'Invalid file URL' });
    }
    if (!manifest.media.some((m) => m.url === url)) {
      manifest.media.unshift({
        url, pathname, contentType, size, width, height,
        type: mediaType(contentType),
        name: String(name || pathname || '').slice(0, 200),
        uploadedAt: new Date().toISOString(),
      });
      await writeManifest(manifest);
    }
    return res.status(200).json({ media: manifest.media });
  }

  if (req.method === 'DELETE') {
    const { url } = body;
    const item = manifest.media.find((m) => m.url === url);
    if (!item) return res.status(404).json({ error: 'File not found' });
    manifest.media = manifest.media.filter((m) => m.url !== url);
    for (const [slot, value] of Object.entries(manifest.slots)) {
      if (value.url === url) delete manifest.slots[slot];
    }
    await writeManifest(manifest);
    try { await del(url); } catch (err) { console.error('blob delete failed', err); }
    return res.status(200).json({ media: manifest.media, assignments: manifest.slots });
  }

  res.status(405).end();
}

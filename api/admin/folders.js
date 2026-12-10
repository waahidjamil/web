import { requireAdmin, readJson } from '../../lib/auth.js';
import { readConfig, writeConfig } from '../../lib/store.js';

// POST { action: 'move', urls: [...], folder: 'Name' | null }   move files (null = Unsorted)
// POST { action: 'create', folder: 'Name' }                      add an empty folder
// POST { action: 'rename', folder: 'Old', to: 'New' }
// POST { action: 'delete', folder: 'Name' }                      files go back to Unsorted
const clean = (v) => String(v ?? '').replace(/[\u0000-\u001f]/g, '').trim().slice(0, 60);

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (!requireAdmin(req, res)) return;
  if (req.method !== 'POST') return res.status(405).end();
  const b = await readJson(req);
  const c = await readConfig();
  const list = new Set(c.folderList);

  if (b.action === 'move') {
    const folder = b.folder === null ? null : clean(b.folder);
    for (const url of (b.urls || []).slice(0, 500)) {
      if (folder) c.folders[url] = folder; else delete c.folders[url];
    }
    if (folder) list.add(folder);
  } else if (b.action === 'create') {
    const f = clean(b.folder); if (!f) return res.status(400).json({ error: 'Folder needs a name' });
    list.add(f);
  } else if (b.action === 'rename') {
    const from = clean(b.folder), to = clean(b.to); if (!to) return res.status(400).json({ error: 'Folder needs a name' });
    list.delete(from); list.add(to);
    for (const [u, f] of Object.entries(c.folders)) if (f === from) c.folders[u] = to;
  } else if (b.action === 'delete') {
    const f = clean(b.folder); list.delete(f);
    for (const [u, v] of Object.entries(c.folders)) if (v === f) delete c.folders[u];
  } else {
    return res.status(400).json({ error: 'Unknown action' });
  }
  for (const f of Object.values(c.folders)) list.add(f);
  c.folderList = [...list].sort((a, z) => a.localeCompare(z));
  await writeConfig(c);
  res.status(200).json({ folders: c.folders, folderList: c.folderList });
}

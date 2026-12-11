import { requireAdmin, readJson } from '../../lib/auth.js';
import { listLeads } from '../../lib/leads.js';
import { del } from '@vercel/blob';

// GET → all leads (newest first).  DELETE { urls: [...] } → remove those leads permanently.
export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (!requireAdmin(req, res)) return;
  try {
    if (req.method === 'DELETE') {
      const { urls = [] } = await readJson(req);
      const ok = urls.filter((u) => /^https:\/\/[a-z0-9]+\.public\.blob\.vercel-storage\.com\/leads\//.test(String(u))).slice(0, 500);
      if (!ok.length) return res.status(400).json({ error: 'Nothing to delete' });
      await del(ok);
      const leads = (await listLeads()).filter((l) => !ok.includes(l.url)); // listing can lag a moment
      return res.status(200).json({ leads, deleted: ok.length });
    }
    res.status(200).json({ leads: await listLeads() });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

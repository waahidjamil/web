import { requireAdmin } from '../../lib/auth.js';
import { listLeads } from '../../lib/leads.js';

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (!requireAdmin(req, res)) return;
  try {
    res.status(200).json({ leads: await listLeads() });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

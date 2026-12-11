import { readJson } from '../lib/auth.js';
import { saveLead, sendToFub, sendToWebhook } from '../lib/leads.js';

// Public: the "Request price & details" form on listing pages.
const LISTINGS = {
  '979 Saigon Circle, McLean, VA 22102': { street: '979 Saigon Circle', city: 'McLean', state: 'VA', zip: '22102' },
};
const clean = (v, n = 200) => String(v ?? '').replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, n);

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).end();
  let b;
  try { b = await readJson(req); } catch { return res.status(400).json({ error: 'Bad request' }); }

  if (b.company) return res.status(200).json({ ok: true }); // honeypot filled → bot; pretend success

  const lead = {
    firstName: clean(b.firstName, 80),
    lastName: clean(b.lastName, 80),
    email: clean(b.email, 160).toLowerCase(),
    phone: clean(b.phone, 40),
    hasAgent: b.hasAgent === 'yes' ? 'yes' : 'no',
    agentName: b.hasAgent === 'yes' ? clean(b.agentName, 120) : '',
    agentBrokerage: b.hasAgent === 'yes' ? clean(b.agentBrokerage, 120) : '',
    message: String(b.message ?? '').trim().slice(0, 2000),
    showingDate: clean(b.showingDate, 40),
    showingTime: clean(b.showingTime, 40),
    property: clean(b.property, 120),
    page: clean(b.page, 300),
    receivedAt: new Date().toISOString(),
  };
  if (!lead.firstName || !lead.lastName || !/^\S+@\S+\.\S+$/.test(lead.email) || lead.phone.replace(/\D/g, '').length < 10) {
    return res.status(400).json({ error: 'Please fill in your name, email and phone.' });
  }
  if (lead.hasAgent === 'yes' && !lead.agentName) {
    return res.status(400).json({ error: "Please add your agent's name." });
  }
  Object.assign(lead, LISTINGS[lead.property] || {});

  try {
    await saveLead(lead);
  } catch (err) {
    console.error('saveLead failed', err);
    return res.status(500).json({ error: 'Could not save' });
  }
  // Hand off to the CRM / automation (whichever is configured). The lead is
  // already saved in the admin, so a failure here never loses it.
  const results = await Promise.allSettled([sendToFub(lead), sendToWebhook(lead)]);
  results.forEach((r, i) => {
    const name = ['FUB', 'webhook'][i];
    if (r.status === 'rejected') console.error(name + ' send failed', r.reason);
    else if (r.value.ok === false) console.error(name + ' rejected lead', r.value.status);
  });
  res.status(200).json({ ok: true });
}

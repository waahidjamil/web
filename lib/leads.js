import crypto from 'node:crypto';
import { put, list, get } from '@vercel/blob';

// Leads are saved in Vercel Blob ENCRYPTED (AES-256-GCM). The store is public,
// so without encryption anyone with a file's URL could read it.
// Key: LEADS_SECRET if set, otherwise derived from ADMIN_PASSWORD.
// NOTE: if the key changes (e.g. ADMIN_PASSWORD changed with no LEADS_SECRET),
// older leads can no longer be read — download a CSV from /admin first.
const PREFIX = 'leads/';

function key() {
  const secret = process.env.LEADS_SECRET || process.env.ADMIN_PASSWORD;
  if (!secret) throw new Error('No LEADS_SECRET or ADMIN_PASSWORD set');
  return crypto.createHash('sha256').update('jamilrealty-leads:' + secret).digest();
}

function encrypt(obj) {
  const iv = crypto.randomBytes(12);
  const c = crypto.createCipheriv('aes-256-gcm', key(), iv);
  const data = Buffer.concat([c.update(JSON.stringify(obj), 'utf8'), c.final()]);
  return JSON.stringify({ v: 1, iv: iv.toString('base64'), tag: c.getAuthTag().toString('base64'), data: data.toString('base64') });
}

function decrypt(text) {
  const { iv, tag, data } = JSON.parse(text);
  const d = crypto.createDecipheriv('aes-256-gcm', key(), Buffer.from(iv, 'base64'));
  d.setAuthTag(Buffer.from(tag, 'base64'));
  return JSON.parse(Buffer.concat([d.update(Buffer.from(data, 'base64')), d.final()]).toString('utf8'));
}

export async function saveLead(lead) {
  const id = new Date().toISOString().replace(/[:.]/g, '-') + '-' + crypto.randomBytes(16).toString('hex');
  await put(`${PREFIX}${id}.json`, encrypt(lead), {
    access: 'public', contentType: 'application/json', addRandomSuffix: true, cacheControlMaxAge: 60 * 60 * 24 * 365,
  });
}

export async function listLeads() {
  const blobs = [];
  let cursor;
  do {
    const page = await list({ prefix: PREFIX, cursor, limit: 1000 });
    blobs.push(...page.blobs);
    cursor = page.hasMore ? page.cursor : undefined;
  } while (cursor);
  const leads = await Promise.all(blobs.map(async (b) => {
    try {
      const r = await get(b.url, { access: 'public' });
      return { ...decrypt(await new Response(r.stream).text()), url: b.url };
    } catch {
      return { unreadable: true, receivedAt: b.uploadedAt, url: b.url };
    }
  }));
  return leads.sort((a, b) => String(b.receivedAt).localeCompare(String(a.receivedAt)));
}

// Optional: send the lead into Follow Up Boss so FUB notifies the team and runs
// its action plans (e.g. auto-email the price + details). Only runs if
// FUB_API_KEY is set in Vercel. Uses the Events API ("Property Inquiry").
export async function sendToFub(lead) {
  const apiKey = process.env.FUB_API_KEY;
  if (!apiKey) return { skipped: true };
  const body = {
    source: 'jamilrealty.com',
    system: 'Jamil Realty Website',
    type: 'Property Inquiry',
    message: [lead.message, lead.hasAgent === 'yes' ? `Working with an agent: ${lead.agentName}${lead.agentBrokerage ? ` (${lead.agentBrokerage})` : ''}` : ''].filter(Boolean).join('\n'),
    person: {
      firstName: lead.firstName,
      lastName: lead.lastName,
      emails: [{ value: lead.email }],
      phones: [{ value: lead.phone }],
      tags: ['Website Lead', lead.property],
    },
    property: { street: lead.street, city: lead.city, state: lead.state, code: lead.zip, url: lead.page },
  };
  const res = await fetch('https://api.followupboss.com/v1/events', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: 'Basic ' + Buffer.from(apiKey + ':').toString('base64'),
    },
    body: JSON.stringify(body),
  });
  return { ok: res.ok, status: res.status };
}

// Optional: send the lead to any webhook URL (GoHighLevel inbound webhook,
// Zapier, Make, etc.). Only runs if LEAD_WEBHOOK_URL is set in Vercel.
export async function sendToWebhook(lead) {
  const url = process.env.LEAD_WEBHOOK_URL;
  if (!url) return { skipped: true };
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      first_name: lead.firstName, last_name: lead.lastName, email: lead.email, phone: lead.phone,
      working_with_agent: lead.hasAgent, agent_name: lead.agentName, agent_brokerage: lead.agentBrokerage, message: lead.message,
      property: lead.property, property_street: lead.street, property_city: lead.city,
      property_state: lead.state, property_zip: lead.zip, page: lead.page,
      source: 'jamilrealty.com', received_at: lead.receivedAt,
    }),
  });
  return { ok: res.ok, status: res.status };
}

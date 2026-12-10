# Site media admin (jamilrealty.com/admin)

Upload photos/videos and choose what shows in each spot on the site, no code needed.

## How it works
- `admin/index.html` is the admin page (password login).
- `api/admin/*` are Vercel functions: login, upload token, library, assigning files to spots.
- Files are stored in **Vercel Blob**. One JSON file (`config/site-media.json` in Blob) records the library and which file is in which spot.
- `js/slots.js` runs on each page, asks `/api/media` what's assigned, and swaps the image/video. If nothing is assigned (or anything fails) the page keeps its original image.

## Setup (one time, in Vercel → project "web")
1. Storage → Create → Blob → **Public** access → connect to this project (all environments). This adds `BLOB_STORE_ID` (OIDC); a `BLOB_READ_WRITE_TOKEN` also works.
2. Settings → Environment Variables → add `ADMIN_PASSWORD` (Production + Preview).
3. Redeploy.

## Adding a new swappable spot
1. Add an entry in `lib/slots.js` (id, label, where, default image, accepts).
2. In the HTML put `data-slot="<id>"` on the `<img>`, or `data-slot="<id>" data-slot-mode="bg"` on an element with a CSS background.
3. Make sure that page has `<script src="js/slots.js"></script>` in `<head>`.

`admin/blob-client.js` is a bundled copy of `@vercel/blob/client`. Rebuild with `npm run build:admin` after upgrading `@vercel/blob`.

## Listing lead form ("Request price & details")
- Form on listing pages posts to `api/lead.js`. Leads are saved **encrypted** in Blob under `leads/` and shown in /admin → Leads (CSV download).
- Encryption key: `LEADS_SECRET` env var if set, otherwise derived from `ADMIN_PASSWORD`. If that key changes, older leads become unreadable — download the CSV first.
- Optional hand-offs (set in Vercel → Environment Variables, then redeploy):
  - `FUB_API_KEY` → sends a "Property Inquiry" event to Follow Up Boss (triggers FUB action plans/automations).
  - `LEAD_WEBHOOK_URL` → POSTs the lead as JSON to any webhook (GoHighLevel inbound webhook, Zapier, Make).
- To add a new listing: copy `979-saigon-cir.html`, change the hidden `property` value, and add the address to `LISTINGS` in `api/lead.js`.

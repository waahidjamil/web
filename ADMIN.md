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

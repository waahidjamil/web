import { get, put, list, del } from '@vercel/blob';
import { DEFAULT_LISTINGS, publicListings } from './listings.js';

// Storage layout in Vercel Blob:
//   media/...                       the uploaded photos/videos (the library = whatever is in here)
//   config/slots-<time>.json        which file is shown in each spot; a new file per save so the
//                                   admin always reads the newest one (never a stale cached copy)
//   config/site-media.json          public copy for visitors' browsers (may be up to ~1 min old)
const PUBLIC_FILE = 'config/site-media.json';
const VERSION_PREFIX = 'config/slots-';
const KEEP_VERSIONS = 10;
// Newest first. Use the millisecond timestamp in the file name: Blob's uploadedAt
// only has 1-second precision, so two saves in the same second would tie.
const versionTime = (b) => Number((b.pathname.match(/slots-(\d+)/) || [])[1] || 0);
const newestFirst = (a, b) => versionTime(b) - versionTime(a);

const VIDEO_EXT = /\.(mp4|mov|m4v|webm|ogv)$/i;
export const typeFromPath = (p = '') => (VIDEO_EXT.test(p) ? 'video' : 'image');

async function readJsonBlob(urlOrPath) {
  const result = await get(urlOrPath, { access: 'public' });
  if (!result || result.statusCode !== 200) return null;
  try { return JSON.parse(await new Response(result.stream).text()); } catch { return null; }
}

async function listAll(prefix) {
  const blobs = [];
  let cursor;
  do {
    const page = await list({ prefix, cursor, limit: 1000 });
    blobs.push(...page.blobs);
    cursor = page.hasMore ? page.cursor : undefined;
  } while (cursor);
  return blobs;
}

// For visitors: cheap, CDN-cached read.
export async function readPublicSlots() {
  return (await readPublic()).slots;
}
export async function readPublic() {
  const data = (await readJsonBlob(PUBLIC_FILE)) || {};
  return { slots: data.slots || {}, listings: data.listings || publicListings(DEFAULT_LISTINGS) };
}

// For the admin: always the latest saved version.
// Shape: { slots: {spotId: {url,type}}, folders: {fileUrl: folderName}, folderList: [names] }
export async function readConfig() {
  const versions = await listAll(VERSION_PREFIX);
  let data = null;
  if (versions.length) {
    versions.sort(newestFirst);
    data = await readJsonBlob(versions[0].url); // unique URL per version, so never stale
  } else {
    data = await readJsonBlob(PUBLIC_FILE);
  }
  const config = { slots: {}, folders: {}, folderList: [], ...(data || {}) };
  if (!Array.isArray(config.listings)) config.listings = DEFAULT_LISTINGS.map((l) => ({ ...l }));
  return config;
}

export async function writeConfig(config) {
  const { slots = {}, folders = {}, folderList = [] } = config;
  const listings = Array.isArray(config.listings) ? config.listings : DEFAULT_LISTINGS;
  const common = { access: 'public', contentType: 'application/json', addRandomSuffix: false };
  const savedAt = new Date().toISOString();
  const full = JSON.stringify({ version: 4, savedAt, slots, folders, folderList, listings }, null, 2);
  await put(`${VERSION_PREFIX}${Date.now()}.json`, full, { ...common, cacheControlMaxAge: 60 * 60 * 24 * 365 });
  // Visitors only need the spots and the visible listings.
  await put(PUBLIC_FILE, JSON.stringify({ version: 4, savedAt, slots, listings: publicListings(listings) }), { ...common, allowOverwrite: true, cacheControlMaxAge: 60 });
  const versions = await listAll(VERSION_PREFIX);
  versions.sort(newestFirst);
  const old = versions.slice(KEEP_VERSIONS).map((v) => v.url);
  if (old.length) await del(old).catch(() => {});
}

// Back-compat helpers (spots only).
export async function readSlots() { return (await readConfig()).slots; }
export async function writeSlots(slots) { const c = await readConfig(); c.slots = slots; await writeConfig(c); }

// The library is simply everything under media/ in the store.
export async function listMedia() {
  const blobs = await listAll('media/');
  blobs.sort((a, b) => new Date(b.uploadedAt) - new Date(a.uploadedAt));
  return blobs.map((b) => {
    const file = b.pathname.replace(/^media\//, '');
    const name = file.replace(/-[A-Za-z0-9]{20,}(?=\.[^.]+$)/, ''); // drop the random suffix
    return { url: b.url, pathname: b.pathname, name, size: b.size, uploadedAt: b.uploadedAt, type: typeFromPath(b.pathname) };
  });
}

export async function deleteMedia(url) {
  await del(url);
}

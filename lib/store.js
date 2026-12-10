import { get, put } from '@vercel/blob';

// One small JSON file in Vercel Blob holds everything the admin manages:
//   slots: which uploaded file is shown in each spot on the site
//   media: the library of uploaded photos/videos
const MANIFEST = 'config/site-media.json';

const EMPTY = () => ({ version: 1, slots: {}, media: [] });

export async function readManifest({ fresh = false } = {}) {
  const result = await get(MANIFEST, { access: 'public', useCache: !fresh });
  if (!result || result.statusCode !== 200) return EMPTY();
  const text = await new Response(result.stream).text();
  try {
    const data = JSON.parse(text);
    return { ...EMPTY(), ...data };
  } catch {
    return EMPTY();
  }
}

export async function writeManifest(data) {
  await put(MANIFEST, JSON.stringify(data, null, 2), {
    access: 'public',
    contentType: 'application/json',
    addRandomSuffix: false,
    allowOverwrite: true,
    cacheControlMaxAge: 60,
  });
}

export function mediaType(contentType = '') {
  return contentType.startsWith('video/') ? 'video' : 'image';
}

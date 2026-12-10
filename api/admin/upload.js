import { handleUpload } from '@vercel/blob/client';
import { isLoggedIn, readJson } from '../../lib/auth.js';

// Hands the browser a short-lived token so large files (videos) upload straight
// to Vercel Blob instead of going through this function.
export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();
  const body = await readJson(req);
  try {
    const result = await handleUpload({
      body,
      request: req,
      onBeforeGenerateToken: async (pathname) => {
        if (!isLoggedIn(req)) throw new Error('Not logged in');
        if (!pathname.startsWith('media/')) throw new Error('Invalid upload path');
        return {
          allowedContentTypes: ['image/*', 'video/*'],
          maximumSizeInBytes: 300 * 1024 * 1024, // 300 MB
          addRandomSuffix: true,
          cacheControlMaxAge: 60 * 60 * 24 * 365, // files never change once uploaded
        };
      },
    });
    res.status(200).json(result);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
}

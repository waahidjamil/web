import { handleUploadPresigned } from '@vercel/blob/client';
import { issueSignedToken } from '@vercel/blob';
import { isLoggedIn, readJson } from '../../lib/auth.js';

// Hands the browser a short-lived presigned URL so large files (videos) upload
// straight to Vercel Blob instead of going through this function.
// Works with the store's OIDC connection (BLOB_STORE_ID) or a BLOB_READ_WRITE_TOKEN.
const LIMITS = {
  allowedContentTypes: ['image/*', 'video/*'],
  maximumSizeInBytes: 300 * 1024 * 1024, // 300 MB
};

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();
  const body = await readJson(req);
  try {
    const result = await handleUploadPresigned({
      body,
      request: req,
      getSignedToken: async (pathname) => {
        if (!isLoggedIn(req)) throw new Error('Not logged in');
        if (!pathname.startsWith('media/')) throw new Error('Invalid upload path');
        const validUntil = Date.now() + 60 * 60 * 1000;
        const token = await issueSignedToken({ pathname, operations: ['put'], validUntil, ...LIMITS });
        return {
          token,
          urlOptions: {
            ...LIMITS,
            validUntil,
            addRandomSuffix: true,
            cacheControlMaxAge: 60 * 60 * 24 * 365, // files never change once uploaded
          },
        };
      },
    });
    res.status(200).json(result);
  } catch (err) {
    console.error('upload token error', err);
    res.status(400).json({ error: err.message });
  }
}

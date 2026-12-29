import crypto from 'node:crypto';

const DEFAULT_SUPER_ADMINS = ['gulesh788@gmail.com', 'leovantage059@gmail.com'];

function sanitizeFolderPath(rawFolder, baseFolder) {
  const cleanBase = String(baseFolder || 'leovantage')
    .toLowerCase()
    .replace(/[^a-z0-9/_-]+/g, '-')
    .replace(/\/+/g, '/')
    .replace(/^\/+|\/+$/g, '');

  const cleanSub = String(rawFolder || '')
    .toLowerCase()
    .replace(/\.\./g, '')
    .replace(/[^a-z0-9/_-]+/g, '-')
    .replace(/\/+/g, '/')
    .replace(/^\/+|\/+$/g, '');

  if (!cleanSub) return cleanBase || 'leovantage';
  if (cleanBase && (cleanSub === cleanBase || cleanSub.startsWith(`${cleanBase}/`))) {
    return cleanSub;
  }
  return cleanBase ? `${cleanBase}/${cleanSub}` : cleanSub;
}

export async function verifyAdminFirebaseToken(idToken, env) {
  const firebaseApiKey = (env.FIREBASE_API_KEY || env.VITE_FIREBASE_API_KEY || '').trim();
  if (!firebaseApiKey) {
    return {
      ok: false,
      status: 500,
      error: 'Firebase API key is missing on the server environment.'
    };
  }

  let lookupData;
  try {
    const resp = await fetch(
      `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(firebaseApiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idToken })
      }
    );

    if (!resp.ok) {
      return { ok: false, status: 401, error: 'Invalid or expired admin session token.' };
    }
    lookupData = await resp.json();
  } catch {
    return { ok: false, status: 502, error: 'Unable to verify Firebase Auth token right now.' };
  }

  const user = lookupData?.users?.[0];
  const email = String(user?.email || '').trim().toLowerCase();
  if (!user || !email || user.emailVerified !== true) {
    return { ok: false, status: 403, error: 'Verified admin Google account required.' };
  }

  const envEmails = String(env.ADMIN_EMAILS || env.VITE_ADMIN_EMAILS || '')
    .split(',')
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);

  const envDomain = String(env.ADMIN_DOMAIN || env.VITE_ADMIN_DOMAIN || 'leovantage.com')
    .trim()
    .toLowerCase()
    .replace(/^@/, '');

  const allowedEmails = new Set([...DEFAULT_SUPER_ADMINS, ...envEmails]);
  if (allowedEmails.has(email) || (envDomain && email.endsWith(`@${envDomain}`))) {
    return { ok: true, email };
  }

  // Check delegated admin in Firestore admin_allowlist using the caller's own ID token
  const projectId = (env.FIREBASE_PROJECT_ID || env.VITE_FIREBASE_PROJECT_ID || '').trim();
  if (projectId) {
    try {
      const allowUrl = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(projectId)}/databases/(default)/documents/admin_allowlist/${encodeURIComponent(email)}`;
      const allowResp = await fetch(allowUrl, {
        headers: { Authorization: `Bearer ${idToken}` }
      });
      if (allowResp.ok) {
        return { ok: true, email };
      }
    } catch {
      // Fail closed below
    }
  }

  return { ok: false, status: 403, error: 'This account is not authorized to upload media.' };
}

/**
 * Generates a short-lived Cloudinary signed upload payload.
 * Runs ONLY on the server (Vercel serverless function or Vite dev server middleware)
 * so CLOUDINARY_API_SECRET is never exposed to the browser bundle.
 */
export async function processCloudinarySignRequest({ method, headers, body, env }) {
  if (method !== 'POST') {
    return {
      status: 405,
      payload: { error: 'Method not allowed. Use POST.' }
    };
  }

  const cloudName = String(env.CLOUDINARY_CLOUD_NAME || '').trim();
  const apiKey = String(env.CLOUDINARY_API_KEY || '').trim();
  const apiSecret = String(env.CLOUDINARY_API_SECRET || '').trim();
  const baseFolder = String(env.CLOUDINARY_UPLOAD_FOLDER || 'leovantage').trim();

  if (!cloudName || !apiKey || !apiSecret) {
    return {
      status: 501,
      payload: {
        configured: false,
        error:
          'Cloudinary credentials are not set yet. Add CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET in your Admin Panel .env file (and Vercel Environment Variables).'
      }
    };
  }

  const authHeader = String(headers?.authorization || headers?.Authorization || '');
  const idToken = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  if (!idToken) {
    return {
      status: 401,
      payload: { error: 'Missing admin authentication token.' }
    };
  }

  const authCheck = await verifyAdminFirebaseToken(idToken, env);
  if (!authCheck.ok) {
    return {
      status: authCheck.status,
      payload: { error: authCheck.error }
    };
  }

  const requestedFolder = typeof body?.folder === 'string' ? body.folder : '';
  const folder = sanitizeFolderPath(requestedFolder, baseFolder);
  const timestamp = Math.floor(Date.now() / 1000);

  // Cloudinary signature requires parameters sorted alphabetically + API secret appended
  const paramsToSign = { folder, timestamp };
  const serialized = Object.keys(paramsToSign)
    .sort()
    .map((key) => `${key}=${paramsToSign[key]}`)
    .join('&');

  const signature = crypto
    .createHash('sha1')
    .update(`${serialized}${apiSecret}`)
    .digest('hex');

  return {
    status: 200,
    payload: {
      configured: true,
      cloudName,
      apiKey,
      folder,
      timestamp,
      signature
    }
  };
}

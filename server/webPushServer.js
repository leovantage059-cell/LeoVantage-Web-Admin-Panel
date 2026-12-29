import crypto from 'node:crypto';
import { setVapidDetails, sendNotification } from 'web-push';
import { verifyAdminFirebaseToken } from './cloudinarySign.js';

let cachedAccessToken = '';
let cachedAccessTokenExpiry = 0;

function base64UrlEncode(input) {
  const buf = Buffer.isBuffer(input) ? input : Buffer.from(String(input), 'utf8');
  return buf
    .toString('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/g, '');
}

function getServiceAccountConfig(env) {
  const rawJson = String(env.FIREBASE_SERVICE_ACCOUNT_JSON || '').trim();
  if (rawJson) {
    try {
      const parsed = JSON.parse(rawJson);
      if (parsed.project_id && parsed.client_email && parsed.private_key) {
        return {
          projectId: String(parsed.project_id).trim(),
          clientEmail: String(parsed.client_email).trim(),
          privateKey: String(parsed.private_key).replace(/\\n/g, '\n')
        };
      }
    } catch {
      // Fall through to individual env vars
    }
  }

  const projectId = String(env.FIREBASE_PROJECT_ID || env.VITE_FIREBASE_PROJECT_ID || '').trim();
  const clientEmail = String(env.FIREBASE_CLIENT_EMAIL || '').trim();
  const privateKey = String(env.FIREBASE_PRIVATE_KEY || '')
    .trim()
    .replace(/^["']|["']$/g, '')
    .replace(/\\n/g, '\n');

  if (projectId && clientEmail && privateKey) {
    return { projectId, clientEmail, privateKey };
  }
  return null;
}

export function getVapidConfig(env) {
  const publicKey = String(env.VAPID_PUBLIC_KEY || env.VITE_VAPID_PUBLIC_KEY || '').trim();
  const privateKey = String(env.VAPID_PRIVATE_KEY || '').trim();
  const subject = String(env.VAPID_SUBJECT || 'mailto:info@leovantagewebstudio.com').trim();
  return {
    publicKey,
    privateKey,
    subject,
    configured: Boolean(publicKey && privateKey)
  };
}

async function getServiceAccountAccessToken(saConfig) {
  const nowSec = Math.floor(Date.now() / 1000);
  if (cachedAccessToken && cachedAccessTokenExpiry - 120 > nowSec) {
    return cachedAccessToken;
  }

  const header = base64UrlEncode(JSON.stringify({ alg: 'RS256', typ: 'JWT' }));
  const claimSet = base64UrlEncode(
    JSON.stringify({
      iss: saConfig.clientEmail,
      scope: 'https://www.googleapis.com/auth/datastore',
      aud: 'https://oauth2.googleapis.com/token',
      iat: nowSec,
      exp: nowSec + 3600
    })
  );

  const signingInput = `${header}.${claimSet}`;
  const signer = crypto.createSign('RSA-SHA256');
  signer.update(signingInput);
  signer.end();
  const signature = base64UrlEncode(signer.sign(saConfig.privateKey));
  const assertion = `${signingInput}.${signature}`;

  const tokenResp = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
      assertion
    })
  });

  if (!tokenResp.ok) {
    const errText = await tokenResp.text().catch(() => '');
    throw new Error(`Service account OAuth failed (${tokenResp.status}): ${errText.slice(0, 140)}`);
  }

  const tokenData = await tokenResp.json();
  cachedAccessToken = String(tokenData.access_token || '');
  cachedAccessTokenExpiry = nowSec + Number(tokenData.expires_in || 3600);
  return cachedAccessToken;
}

function fromFirestoreValue(val) {
  if (!val || typeof val !== 'object') return null;
  if ('stringValue' in val) return val.stringValue;
  if ('integerValue' in val) return Number(val.integerValue);
  if ('doubleValue' in val) return Number(val.doubleValue);
  if ('booleanValue' in val) return Boolean(val.booleanValue);
  if ('timestampValue' in val) return val.timestampValue;
  if ('nullValue' in val) return null;
  if ('arrayValue' in val) {
    const items = val.arrayValue?.values || [];
    return items.map(fromFirestoreValue);
  }
  if ('mapValue' in val) {
    const fields = val.mapValue?.fields || {};
    const out = {};
    for (const [k, v] of Object.entries(fields)) {
      out[k] = fromFirestoreValue(v);
    }
    return out;
  }
  return null;
}

function toFirestoreValue(val) {
  if (val === null || val === undefined) return { nullValue: null };
  if (typeof val === 'boolean') return { booleanValue: val };
  if (typeof val === 'number') {
    if (Number.isInteger(val)) return { integerValue: String(val) };
    return { doubleValue: val };
  }
  if (typeof val === 'string') return { stringValue: val };
  if (Array.isArray(val)) {
    return { arrayValue: { values: val.map(toFirestoreValue) } };
  }
  if (typeof val === 'object') {
    const fields = {};
    for (const [k, v] of Object.entries(val)) {
      if (v !== undefined) fields[k] = toFirestoreValue(v);
    }
    return { mapValue: { fields } };
  }
  return { stringValue: String(val) };
}

async function resolveFirestoreAuth(env, fallbackIdToken) {
  const sa = getServiceAccountConfig(env);
  if (sa) {
    const token = await getServiceAccountAccessToken(sa);
    return { projectId: sa.projectId, bearerToken: token, mode: 'service-account' };
  }
  const projectId = String(env.FIREBASE_PROJECT_ID || env.VITE_FIREBASE_PROJECT_ID || '').trim();
  if (projectId && fallbackIdToken) {
    return { projectId, bearerToken: fallbackIdToken, mode: 'admin-id-token' };
  }
  return null;
}

async function fetchPushSubscriptionsMap(projectId, bearerToken) {
  const url = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(projectId)}/databases/(default)/documents/site_settings/admin_push_subscriptions`;
  const resp = await fetch(url, {
    headers: { Authorization: `Bearer ${bearerToken}` }
  });
  if (resp.status === 404) return {};
  if (!resp.ok) {
    throw new Error(`Failed reading admin_push_subscriptions (${resp.status})`);
  }
  const docData = await resp.json();
  const parsed = fromFirestoreValue({ mapValue: { fields: docData.fields || {} } }) || {};
  return parsed.subscriptions && typeof parsed.subscriptions === 'object' ? parsed.subscriptions : {};
}

async function savePushSubscriptionsMap(projectId, bearerToken, subscriptionsMap) {
  const url =
    `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(projectId)}/databases/(default)/documents/site_settings/admin_push_subscriptions` +
    '?updateMask.fieldPaths=subscriptions&updateMask.fieldPaths=updatedAtMs';
  await fetch(url, {
    method: 'PATCH',
    headers: {
      Authorization: `Bearer ${bearerToken}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      fields: {
        subscriptions: toFirestoreValue(subscriptionsMap),
        updatedAtMs: toFirestoreValue(Date.now())
      }
    })
  });
}

function waitMs(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Handles GET (config status) and POST (dispatch real VAPID Web Push)
 * on /api/push-send for LeoVantage Admin OS.
 */
export async function processAdminPushRequest({ method, headers, body, env }) {
  if (method !== 'GET' && method !== 'POST') {
    return { status: 405, payload: { error: 'Method not allowed. Use GET or POST.' } };
  }

  const authHeader = String(headers?.authorization || headers?.Authorization || '');
  const idToken = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  if (!idToken) {
    return { status: 401, payload: { error: 'Missing admin authentication token.' } };
  }

  const authCheck = await verifyAdminFirebaseToken(idToken, env);
  if (!authCheck.ok) {
    return { status: authCheck.status, payload: { error: authCheck.error } };
  }

  const vapid = getVapidConfig(env);
  const hasServiceAccount = Boolean(getServiceAccountConfig(env));

  if (method === 'GET') {
    return {
      status: 200,
      payload: {
        configured: vapid.configured,
        hasVapidPublic: Boolean(vapid.publicKey),
        hasVapidPrivate: Boolean(vapid.privateKey),
        hasServiceAccount,
        vapidPublicKey: vapid.publicKey || ''
      }
    };
  }

  if (!vapid.configured) {
    return {
      status: 501,
      payload: {
        configured: false,
        error:
          'Web Push VAPID keys are not configured yet. Add VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY, and VAPID_SUBJECT in Vercel Environment Variables.'
      }
    };
  }

  let fsAuth;
  try {
    fsAuth = await resolveFirestoreAuth(env, idToken);
  } catch (err) {
    return {
      status: 500,
      payload: { error: `Firestore auth failed: ${err.message}` }
    };
  }

  if (!fsAuth) {
    return {
      status: 500,
      payload: { error: 'Missing Firebase project ID for reading push subscriptions.' }
    };
  }

  const delaySeconds = Math.min(8, Math.max(0, Number(body?.delaySeconds) || 0));
  if (delaySeconds > 0) {
    await waitMs(delaySeconds * 1000);
  }

  let subscriptionsMap;
  try {
    subscriptionsMap = await fetchPushSubscriptionsMap(fsAuth.projectId, fsAuth.bearerToken);
  } catch (err) {
    return { status: 500, payload: { error: err.message } };
  }

  const entries = Object.entries(subscriptionsMap).filter(
    ([, item]) => item && typeof item.endpoint === 'string' && item.keys?.p256dh && item.keys?.auth
  );

  if (entries.length === 0) {
    return {
      status: 200,
      payload: {
        ok: true,
        sent: 0,
        failed: 0,
        pruned: 0,
        totalDevices: 0,
        message: 'No subscribed devices found yet. Enable Background Push on your phone first.'
      }
    };
  }

  const kind = ['inquiry', 'review', 'update'].includes(body?.kind) ? body.kind : 'inquiry';
  const id = String(body?.id || `push-${Date.now()}`).slice(0, 100);
  const title = String(
    body?.title ||
      (kind === 'review'
        ? 'LeoVantage: New Review Pending Approval'
        : 'LeoVantage: Real-Time Lock-Screen Alert')
  ).slice(0, 120);
  const messageBody = String(
    body?.body ||
      (kind === 'review'
        ? 'A client review is awaiting your approval in LeoVantage Admin OS.'
        : 'Background Web Push is active! New website inquiries will now alert you even when the app is closed.')
  ).slice(0, 220);
  const view = String(body?.view || (kind === 'review' ? 'reviews' : 'inquiries')).slice(0, 40);
  const itemId = String(body?.itemId || '').slice(0, 100);

  const pushPayload = JSON.stringify({
    id,
    tag: id,
    kind,
    title,
    body: messageBody,
    view,
    itemId,
    timestamp: Date.now()
  });

  setVapidDetails(vapid.subject, vapid.publicKey, vapid.privateKey);

  let sent = 0;
  let failed = 0;
  const expiredKeys = [];

  await Promise.all(
    entries.map(async ([deviceKey, sub]) => {
      try {
        await sendNotification(
          {
            endpoint: sub.endpoint,
            keys: {
              p256dh: sub.keys.p256dh,
              auth: sub.keys.auth
            }
          },
          pushPayload,
          {
            TTL: 3600,
            urgency: 'high',
            vapidDetails: {
              subject: vapid.subject,
              publicKey: vapid.publicKey,
              privateKey: vapid.privateKey
            }
          }
        );
        sent += 1;
      } catch (err) {
        failed += 1;
        const code = err?.statusCode || 0;
        if (code === 404 || code === 410) {
          expiredKeys.push(deviceKey);
        }
      }
    })
  );

  if (expiredKeys.length > 0) {
    const cleaned = { ...subscriptionsMap };
    expiredKeys.forEach((k) => delete cleaned[k]);
    await savePushSubscriptionsMap(fsAuth.projectId, fsAuth.bearerToken, cleaned).catch(() => {});
  }

  return {
    status: 200,
    payload: {
      ok: true,
      sent,
      failed,
      pruned: expiredKeys.length,
      totalDevices: entries.length
    }
  };
}

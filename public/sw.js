/**
 * LeoVantage Admin OS — Standalone PWA Service Worker (v3)
 *
 * 1. Enables true full-screen standalone WebAPK installation on Android Chrome
 *    and desktop Chrome/Edge (zero top browser URL/link bar).
 * 2. Uses clean network-first passthrough so Firebase real-time data & API calls
 *    are always fresh, with an offline fallback shell for navigation requests.
 * 3. Handles TRUE background / lock-screen / closed-app W3C Web Push events so
 *    Android & Desktop OS wake up the Service Worker immediately when new
 *    website inquiries or client reviews arrive.
 */

const CACHE_NAME = 'lvws-admin-pwa-v3';
const PUSH_SEEN_CACHE = 'lvws-push-seen-v1';
const PUSH_SEEN_KEY = '/__lvws_pushed_ids.json';

const CORE_SHELL = [
  '/',
  '/site.webmanifest',
  '/icon.svg',
  '/pwa-192x192.png',
  '/pwa-512x512.png',
  '/favicon-48x48.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(CORE_SHELL))
      .catch(() => {})
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((k) => k !== CACHE_NAME && k !== PUSH_SEEN_CACHE)
            .map((k) => caches.delete(k))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin || url.pathname.startsWith('/api/')) {
    return;
  }

  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req).catch(() => caches.match('/'))
    );
    return;
  }

  event.respondWith(
    fetch(req)
      .then((res) => {
        if (res && res.status === 200 && res.type === 'basic') {
          const clone = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, clone)).catch(() => {});
        }
        return res;
      })
      .catch(() => caches.match(req))
  );
});

async function recordPushedNotificationId(id) {
  if (!id) return;
  try {
    const cache = await caches.open(PUSH_SEEN_CACHE);
    const existingResp = await cache.match(PUSH_SEEN_KEY);
    let ids = [];
    if (existingResp) {
      const parsed = await existingResp.json().catch(() => []);
      if (Array.isArray(parsed)) ids = parsed;
    }
    const next = Array.from(new Set([...ids, String(id)])).slice(-80);
    await cache.put(
      PUSH_SEEN_KEY,
      new Response(JSON.stringify(next), {
        headers: { 'Content-Type': 'application/json' }
      })
    );
  } catch {
    // Ignore cache storage issues
  }
}

// TRUE BACKGROUND & LOCK-SCREEN WEB PUSH LISTENER
// Wakes up automatically on Android & Desktop even when the Admin Panel PWA is closed!
self.addEventListener('push', (event) => {
  let payload = {};
  if (event.data) {
    try {
      payload = event.data.json();
    } catch {
      payload = { body: event.data.text() };
    }
  }

  const title = String(payload.title || 'LeoVantage Admin OS');
  const body = String(payload.body || 'New studio update received from leovantagewebstudio.com').slice(0, 220);
  const id = String(payload.id || payload.tag || `push-${Date.now()}`);
  const tag = String(payload.tag || id);
  const kind = String(payload.kind || 'inquiry');
  const view = String(payload.view || (kind === 'review' ? 'reviews' : 'inquiries'));
  const itemId = String(payload.itemId || '');
  const timestamp = Number(payload.timestamp) || Date.now();

  const options = {
    body,
    icon: '/pwa-192x192.png',
    badge: '/favicon-48x48.png',
    tag,
    renotify: true,
    silent: false,
    timestamp,
    vibrate: [220, 90, 220],
    data: { view, itemId, id, kind }
  };

  event.waitUntil(
    Promise.all([
      recordPushedNotificationId(id),
      self.registration.showNotification(title, options),
      self.clients
        .matchAll({ type: 'window', includeUncontrolled: true })
        .then((clientList) => {
          clientList.forEach((client) => {
            client.postMessage({
              type: 'LV_PUSH_RECEIVED',
              payload: { id, tag, kind, title, body, view, itemId, timestamp }
            });
          });
        })
        .catch(() => {})
    ])
  );
});

// Notify open client tabs if the browser rotates the PushSubscription endpoint
self.addEventListener('pushsubscriptionchange', (event) => {
  event.waitUntil(
    self.clients
      .matchAll({ type: 'window', includeUncontrolled: true })
      .then((clientList) => {
        clientList.forEach((client) => {
          client.postMessage({ type: 'LV_PUSH_RESUBSCRIBE' });
        });
      })
      .catch(() => {})
  );
});

// Allow client page to delegate showNotification directly to the active Service Worker
self.addEventListener('message', (event) => {
  const data = event.data;
  if (!data || data.type !== 'LV_SHOW_NOTIFICATION') return;

  const title = String(data.title || 'LeoVantage Admin OS');
  const options = data.options || {};
  event.waitUntil(self.registration.showNotification(title, options));
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const payload = event.notification.data || {};
  const targetView = payload.view || 'notifications';
  const itemId = payload.itemId || '';
  const notifId = payload.id || '';

  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      for (const client of clientList) {
        if ('focus' in client) {
          client.focus();
          client.postMessage({
            type: 'LV_NOTIFICATION_CLICK',
            view: targetView,
            itemId,
            id: notifId
          });
          return;
        }
      }
      if (self.clients.openWindow) {
        return self.clients.openWindow(`/?view=${encodeURIComponent(targetView)}`);
      }
      return undefined;
    })
  );
});

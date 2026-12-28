/**
 * LeoVantage Admin OS — Standalone PWA Service Worker
 *
 * 1. Enables true full-screen standalone WebAPK installation on Android Chrome
 *    and desktop Chrome/Edge (zero top browser URL/link bar).
 * 2. Uses clean network-first passthrough so Firebase real-time data & API calls
 *    are always fresh, with an offline fallback shell for navigation requests.
 * 3. Handles system OS popup notification clicks on Phone & PC to focus the app
 *    and navigate directly to the relevant section (Inquiries, Reviews, Projects).
 */

const CACHE_NAME = 'lvws-admin-pwa-v1';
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
        Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  // Never intercept cross-origin Firebase, Cloudinary, Google Auth, or /api/ routes
  if (url.origin !== self.location.origin || url.pathname.startsWith('/api/')) {
    return;
  }

  // Network-first for navigation requests so Admin OS is always fresh
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req).catch(() => caches.match('/'))
    );
    return;
  }

  // Network-first with cache fallback for same-origin static assets & icons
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

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const payload = event.notification.data || {};
  const targetView = payload.view || 'notifications';
  const itemId = payload.itemId || '';

  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      for (const client of clientList) {
        if ('focus' in client) {
          client.focus();
          client.postMessage({
            type: 'LV_NOTIFICATION_CLICK',
            view: targetView,
            itemId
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

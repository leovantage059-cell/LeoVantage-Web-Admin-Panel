/**
 * LeoVantage Admin OS — Acoustic Notification Engine & OS/PWA Popup Dispatcher
 *
 * - Synthesizes warm, non-AI-generic wooden marimba / Rhodes harmonic chimes
 *   using Web Audio API (zero external audio files, zero harsh square-wave beeps).
 * - Dispatches native OS notifications via ServiceWorkerRegistration.showNotification
 *   (required on Android Chrome / standalone PWA) with clean Desktop fallback.
 */

const PREFS_KEY = 'lvws_admin_notif_prefs_v1';
const READ_IDS_KEY = 'lvws_admin_notif_read_v1';
const DEVICE_NOTIFIED_KEY = 'lvws_admin_device_notified_v1';
const PUSH_SEEN_CACHE = 'lvws-push-seen-v1';
const PUSH_SEEN_KEY = '/__lvws_pushed_ids.json';

let sharedAudioCtx = null;

function getAudioContext() {
  if (typeof window === 'undefined') return null;
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return null;
  if (!sharedAudioCtx) {
    sharedAudioCtx = new AudioCtx();
  }
  return sharedAudioCtx;
}

/**
 * Unlock Web Audio on the first user gesture so real-time incoming
 * Firestore notifications can play cleanly on mobile & desktop browsers.
 */
export function primeNotificationAudio() {
  if (typeof window === 'undefined') return () => {};
  const unlock = () => {
    try {
      const ctx = getAudioContext();
      if (ctx && ctx.state === 'suspended') {
        ctx.resume().catch(() => {});
      }
    } catch {
      // Ignore audio unlock errors
    }
  };
  window.addEventListener('pointerdown', unlock, { passive: true });
  window.addEventListener('keydown', unlock, { passive: true });
  return () => {
    window.removeEventListener('pointerdown', unlock);
    window.removeEventListener('keydown', unlock);
  };
}

/**
 * Play one acoustic marimba/Rhodes-inspired resonant note with subtle mallet attack.
 */
function triggerWarmNote(ctx, masterGain, startTime, freq, duration, peakGain = 0.24) {
  // Warm low-pass filter to keep timbre organic and wooden
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(2200, startTime);
  filter.frequency.exponentialRampToValueAtTime(760, startTime + duration);
  filter.Q.value = 0.8;

  // Fundamental tone (warm sine)
  const oscMain = ctx.createOscillator();
  oscMain.type = 'sine';
  oscMain.frequency.setValueAtTime(freq, startTime);

  // Subtle 2nd harmonic warmth (soft triangle, quiet blend)
  const oscHarm = ctx.createOscillator();
  oscHarm.type = 'triangle';
  oscHarm.frequency.setValueAtTime(freq * 2, startTime);

  // Short organic mallet strike transient (4th harmonic fading in 35ms)
  const oscStrike = ctx.createOscillator();
  oscStrike.type = 'sine';
  oscStrike.frequency.setValueAtTime(freq * 3.98, startTime);

  const mainEnv = ctx.createGain();
  mainEnv.gain.setValueAtTime(0.0001, startTime);
  mainEnv.gain.exponentialRampToValueAtTime(peakGain, startTime + 0.009);
  mainEnv.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

  const harmEnv = ctx.createGain();
  harmEnv.gain.setValueAtTime(0.0001, startTime);
  harmEnv.gain.exponentialRampToValueAtTime(peakGain * 0.22, startTime + 0.008);
  harmEnv.gain.exponentialRampToValueAtTime(0.0001, startTime + duration * 0.58);

  const strikeEnv = ctx.createGain();
  strikeEnv.gain.setValueAtTime(0.0001, startTime);
  strikeEnv.gain.exponentialRampToValueAtTime(peakGain * 0.14, startTime + 0.003);
  strikeEnv.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.042);

  oscMain.connect(mainEnv);
  oscHarm.connect(harmEnv);
  oscStrike.connect(strikeEnv);

  mainEnv.connect(filter);
  harmEnv.connect(filter);
  strikeEnv.connect(filter);
  filter.connect(masterGain);

  oscMain.start(startTime);
  oscHarm.start(startTime);
  oscStrike.start(startTime);

  const stopTime = startTime + duration + 0.04;
  oscMain.stop(stopTime);
  oscHarm.stop(stopTime);
  oscStrike.stop(stopTime);
}

/**
 * Play bespoke acoustic notification chime based on event category:
 * - 'inquiry': Warm ascending wooden marimba fifth (D5 -> A5 -> soft D6 shimmer)
 * - 'review':  Gentle boutique glass-marimba pair (E5 -> B5)
 * - 'update':  Clean single studio wood tap (G5)
 */
export async function playStudioNotificationSound(kind = 'inquiry') {
  try {
    const ctx = getAudioContext();
    if (!ctx) return false;
    if (ctx.state === 'suspended') {
      await ctx.resume();
    }

    const now = ctx.currentTime + 0.015;
    const master = ctx.createGain();
    master.gain.setValueAtTime(0.85, now);
    master.connect(ctx.destination);

    if (kind === 'review') {
      triggerWarmNote(ctx, master, now, 659.25, 0.36, 0.22); // E5
      triggerWarmNote(ctx, master, now + 0.125, 987.77, 0.52, 0.20); // B5
    } else if (kind === 'update') {
      triggerWarmNote(ctx, master, now, 783.99, 0.34, 0.19); // G5
    } else {
      // New Inquiry: distinctive warm studio double-chime + soft top bloom
      triggerWarmNote(ctx, master, now, 587.33, 0.34, 0.24); // D5
      triggerWarmNote(ctx, master, now + 0.115, 880.0, 0.44, 0.23); // A5
      triggerWarmNote(ctx, master, now + 0.225, 1174.66, 0.52, 0.11); // D6 soft overtone
    }
    return true;
  } catch {
    return false;
  }
}

export function getBrowserNotificationPermission() {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  return Notification.permission;
}

export async function requestBrowserNotificationPermission() {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  try {
    return await Notification.requestPermission();
  } catch {
    return Notification.permission || 'denied';
  }
}

/**
 * Ensure /sw.js is registered and active — required on Android Chrome / WebAPK
 * because Android strictly forbids `new Notification()` and requires
 * `ServiceWorkerRegistration.showNotification()`.
 */
export async function ensureActiveServiceWorker() {
  if (typeof window === 'undefined' || !('serviceWorker' in navigator)) {
    return null;
  }

  try {
    let reg = await navigator.serviceWorker.getRegistration('/');
    if (!reg) {
      reg = await navigator.serviceWorker.getRegistration();
    }
    if (!reg) {
      reg = await navigator.serviceWorker.register('/sw.js', {
        scope: '/',
        updateViaCache: 'none'
      });
    }
    if (reg?.active) {
      return reg;
    }

    const readyReg = await Promise.race([
      navigator.serviceWorker.ready,
      new Promise((resolve) => setTimeout(() => resolve(reg || null), 4000))
    ]);
    return readyReg || reg || null;
  } catch {
    return null;
  }
}

export async function getServiceWorkerReadyStatus() {
  if (typeof window === 'undefined' || !('serviceWorker' in navigator)) {
    return 'unsupported';
  }
  const reg = await ensureActiveServiceWorker();
  if (reg?.active) return 'active';
  if (reg?.installing || reg?.waiting) return 'activating';
  return 'inactive';
}

/**
 * Show a native OS / Android PWA popup notification.
 * Uses active Service Worker showNotification() first (mandatory on Android Chrome),
 * then SW postMessage fallback, then desktop Web Notification constructor fallback.
 */
export async function dispatchSystemPopupNotification({
  title,
  body,
  tag = 'lvws-admin-alert',
  view = 'notifications',
  itemId = '',
  onClickFallback
}) {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return { ok: false, method: 'none', reason: 'Notifications API not supported in this browser.' };
  }
  if (Notification.permission !== 'granted') {
    return { ok: false, method: 'none', reason: `Notification permission is "${Notification.permission}".` };
  }

  const options = {
    body: String(body || '').slice(0, 180),
    icon: '/pwa-192x192.png',
    badge: '/favicon-48x48.png',
    tag,
    renotify: true,
    silent: false,
    timestamp: Date.now(),
    vibrate: [140, 60, 160],
    data: { view, itemId }
  };

  let swError = '';
  try {
    const reg = await ensureActiveServiceWorker();
    if (reg && reg.active && typeof reg.showNotification === 'function') {
      await reg.showNotification(title, options);
      return { ok: true, method: 'service-worker', reason: '' };
    }
    if (reg && reg.active) {
      reg.active.postMessage({ type: 'LV_SHOW_NOTIFICATION', title, options });
      return { ok: true, method: 'sw-message', reason: '' };
    }
    swError = 'Service Worker is not active yet.';
  } catch (err) {
    swError = err?.message || 'Service Worker showNotification failed.';
  }

  try {
    const notif = new Notification(title, options);
    notif.onclick = () => {
      window.focus();
      if (typeof onClickFallback === 'function') {
        onClickFallback(view, itemId);
      }
      notif.close();
    };
    return { ok: true, method: 'web-notification', reason: '' };
  } catch (err) {
    return {
      ok: false,
      method: 'none',
      reason: swError || err?.message || 'Unable to show system notification on this device.'
    };
  }
}

export function loadNotificationPrefs() {
  try {
    const raw = localStorage.getItem(PREFS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        soundEnabled: parsed.soundEnabled !== false,
        popupEnabled: parsed.popupEnabled !== false
      };
    }
  } catch {
    // Ignore storage error
  }
  return { soundEnabled: true, popupEnabled: true };
}

export function saveNotificationPrefs(prefs) {
  try {
    localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
  } catch {
    // Ignore storage error
  }
}

export function loadReadNotificationIds() {
  try {
    const raw = localStorage.getItem(READ_IDS_KEY);
    if (raw) {
      const arr = JSON.parse(raw);
      if (Array.isArray(arr)) return new Set(arr.slice(-300));
    }
  } catch {
    // Ignore storage error
  }
  return new Set();
}

export function saveReadNotificationIds(idSet) {
  try {
    const arr = Array.from(idSet).slice(-300);
    localStorage.setItem(READ_IDS_KEY, JSON.stringify(arr));
  } catch {
    // Ignore storage error
  }
}

/**
 * Per-device set of notification IDs that have ALREADY triggered a popup/chime
 * on THIS device. Persisted in localStorage so Android PWA background restarts
 * never swallow newly arrived real website inquiries or pending reviews.
 */
export function loadDeviceNotifiedState() {
  try {
    const raw = localStorage.getItem(DEVICE_NOTIFIED_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.ids)) {
        return { initialized: true, ids: new Set(parsed.ids.slice(-400)) };
      }
    }
  } catch {
    // Ignore storage error
  }
  return { initialized: false, ids: new Set() };
}

export function saveDeviceNotifiedIds(idSet) {
  try {
    const arr = Array.from(idSet).slice(-400);
    localStorage.setItem(DEVICE_NOTIFIED_KEY, JSON.stringify({ ids: arr }));
  } catch {
    // Ignore storage error
  }
}

export function formatRelativeTime(timestampMs) {
  const ts = Number(timestampMs) || Date.now();
  const diffSec = Math.max(0, Math.floor((Date.now() - ts) / 1000));
  if (diffSec < 45) return 'Just now';
  const mins = Math.floor(diffSec / 60);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(ts).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
}

/* ==========================================================================
   W3C BACKGROUND WEB PUSH (VAPID) — LOCK-SCREEN & CLOSED-APP REAL-TIME ALERTS
   ========================================================================== */

export function isWebPushSupported() {
  return (
    typeof window !== 'undefined' &&
    'serviceWorker' in navigator &&
    'PushManager' in window &&
    'Notification' in window
  );
}

export function urlBase64ToUint8Array(base64String) {
  const clean = String(base64String || '').trim();
  const padding = '='.repeat((4 - (clean.length % 4)) % 4);
  const base64 = (clean + padding).replace(/-/g, '+').replace(/_/g, '/');
  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);
  for (let i = 0; i < rawData.length; i += 1) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

export function detectDeviceProfile() {
  if (typeof navigator === 'undefined') {
    return { label: 'Browser Device', platform: 'web', standalone: false };
  }
  const ua = navigator.userAgent || '';
  const standalone =
    window.matchMedia?.('(display-mode: standalone)')?.matches ||
    window.navigator.standalone === true;

  let device = 'Desktop PC';
  let platform = 'desktop';
  if (/Android/i.test(ua)) {
    device = 'Android Phone';
    platform = 'android';
  } else if (/iPhone|iPad|iPod/i.test(ua)) {
    device = 'iOS Device';
    platform = 'ios';
  } else if (/Windows/i.test(ua)) {
    device = 'Windows PC';
    platform = 'windows';
  } else if (/Mac/i.test(ua)) {
    device = 'Mac';
    platform = 'mac';
  } else if (/Linux/i.test(ua)) {
    device = 'Linux PC';
    platform = 'linux';
  }

  return {
    label: standalone ? `${device} (Installed App)` : `${device} (Browser)`,
    platform,
    standalone
  };
}

export async function getExistingWebPushSubscription() {
  if (!isWebPushSupported()) return null;
  try {
    const reg = await ensureActiveServiceWorker();
    if (!reg || !reg.pushManager) return null;
    return await reg.pushManager.getSubscription();
  } catch {
    return null;
  }
}

/**
 * Subscribe this Phone/PC browser's Service Worker to W3C Web Push (VAPID).
 * Automatically handles key rotation if VAPID key changed.
 */
export async function subscribeDeviceToWebPush(vapidPublicKey) {
  if (!isWebPushSupported()) {
    return { ok: false, reason: 'This browser does not support Background Web Push.' };
  }
  if (Notification.permission !== 'granted') {
    return { ok: false, reason: 'Notification permission is not granted yet.' };
  }
  const cleanKey = String(vapidPublicKey || '').trim();
  if (!cleanKey) {
    return { ok: false, reason: 'VAPID public key is not configured yet.' };
  }

  const reg = await ensureActiveServiceWorker();
  if (!reg || !reg.pushManager) {
    return { ok: false, reason: 'Service Worker PushManager is not active yet.' };
  }

  const applicationServerKey = urlBase64ToUint8Array(cleanKey);

  try {
    let sub = await reg.pushManager.getSubscription();
    if (sub) {
      // Verify existing subscription matches current VAPID public key
      const existingKeyBuf = sub.options?.applicationServerKey;
      if (existingKeyBuf) {
        const existingBytes = new Uint8Array(existingKeyBuf);
        const matches =
          existingBytes.length === applicationServerKey.length &&
          existingBytes.every((b, idx) => b === applicationServerKey[idx]);
        if (!matches) {
          await sub.unsubscribe().catch(() => {});
          sub = null;
        }
      }
    }

    if (!sub) {
      sub = await reg.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey
      });
    }

    const json = sub.toJSON();
    if (!json?.endpoint || !json?.keys?.p256dh || !json?.keys?.auth) {
      return { ok: false, reason: 'Browser returned an incomplete push subscription.' };
    }

    return {
      ok: true,
      subscription: {
        endpoint: json.endpoint,
        keys: {
          p256dh: json.keys.p256dh,
          auth: json.keys.auth
        }
      },
      device: detectDeviceProfile()
    };
  } catch (err) {
    return {
      ok: false,
      reason: err?.message || 'Unable to register background push on this device.'
    };
  }
}

/**
 * Reads notification IDs already popped by sw.js while the app was closed/locked,
 * preventing duplicate sound/popup bursts when the user unlocks and opens the PWA.
 */
export async function readServiceWorkerPushedIds() {
  if (typeof window === 'undefined' || !('caches' in window)) return [];
  try {
    const cache = await window.caches.open(PUSH_SEEN_CACHE);
    const resp = await cache.match(PUSH_SEEN_KEY);
    if (!resp) return [];
    const data = await resp.json();
    return Array.isArray(data) ? data.map(String) : [];
  } catch {
    return [];
  }
}

export async function fetchPushServerConfig(idToken) {
  if (!idToken) return { configured: false, vapidPublicKey: '', hasServiceAccount: false };
  try {
    const resp = await fetch('/api/push-send', {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${idToken}`
      }
    });
    if (!resp.ok) {
      return { configured: false, vapidPublicKey: '', hasServiceAccount: false };
    }
    return await resp.json();
  } catch {
    return { configured: false, vapidPublicKey: '', hasServiceAccount: false };
  }
}

export async function dispatchServerBackgroundPush(idToken, payload = {}) {
  if (!idToken) {
    return { ok: false, error: 'Admin session token unavailable.' };
  }
  try {
    const resp = await fetch('/api/push-send', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${idToken}`
      },
      body: JSON.stringify(payload)
    });
    const data = await resp.json().catch(() => ({}));
    if (!resp.ok) {
      return { ok: false, status: resp.status, error: data.error || `Push API failed (${resp.status})` };
    }
    return { ok: true, ...data };
  } catch (err) {
    return { ok: false, error: err?.message || 'Unable to reach /api/push-send' };
  }
}

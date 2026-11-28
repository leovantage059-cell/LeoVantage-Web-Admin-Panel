import { initializeApp, getApps, getApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';
import { getStorage } from 'firebase/storage';
import { initializeAppCheck, ReCaptchaV3Provider } from 'firebase/app-check';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID,
};

const isFirebaseConfigured = Boolean(firebaseConfig.apiKey && firebaseConfig.projectId);

let app = null;
let db = null;
let auth = null;
let storage = null;

// Only initialize Firebase if environment variables are configured
if (isFirebaseConfigured) {
  try {
    app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
    const appCheckKey = import.meta.env.VITE_FIREBASE_APP_CHECK_SITE_KEY;
    if (appCheckKey && typeof window !== 'undefined') {
      try {
        initializeAppCheck(app, {
          provider: new ReCaptchaV3Provider(appCheckKey),
          isTokenAutoRefreshEnabled: true,
        });
      } catch (e) {
        console.warn('[LeoVantage Admin] App Check init warning:', e.message);
      }
    }
    try {
      db = getFirestore(app);
    } catch (e) {
      console.warn('[LeoVantage Admin] Firestore init warning:', e.message);
    }
    try {
      auth = getAuth(app);
    } catch (e) {
      console.warn('[LeoVantage Admin] Auth init warning:', e.message);
    }
    try {
      storage = getStorage(app);
    } catch (e) {
      console.warn('[LeoVantage Admin] Storage init warning:', e.message);
    }
  } catch (error) {
    console.warn('[LeoVantage Admin] Firebase initialization skipped:', error.message);
  }
}

export { app, db, auth, storage, isFirebaseConfigured };
export default app;

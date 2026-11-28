import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  signInWithPopup,
  GoogleAuthProvider,
  signOut,
  onAuthStateChanged,
  getIdTokenResult
} from 'firebase/auth';
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db, isFirebaseConfigured } from '../firebase';

const ENV_ADMIN_EMAILS = (import.meta.env.VITE_ADMIN_EMAILS || '')
  .split(',')
  .map((e) => e.trim().toLowerCase())
  .filter(Boolean);

const ENV_ADMIN_DOMAIN = (import.meta.env.VITE_ADMIN_DOMAIN || '')
  .trim()
  .toLowerCase()
  .replace(/^@/, '');

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [adminProfile, setAdminProfile] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState(null);

  const checkAdminStatus = async (user) => {
    if (!user || !auth || !db) {
      setIsAdmin(false);
      setAdminProfile(null);
      return false;
    }

    const email = (user.email || '').toLowerCase().trim();
    if (!email || !user.emailVerified) {
      setIsAdmin(false);
      setAdminProfile(null);
      setAuthError('Access Denied: A verified Google account email is required.');
      await signOut(auth).catch(() => {});
      return false;
    }

    let hasAdminClaim = false;
    try {
      const tokenResult = await getIdTokenResult(user);
      hasAdminClaim = tokenResult?.claims?.admin === true;
    } catch {
      hasAdminClaim = false;
    }

    const isEnvSuperAdmin =
      ENV_ADMIN_EMAILS.includes(email) ||
      (Boolean(ENV_ADMIN_DOMAIN) && email.endsWith(`@${ENV_ADMIN_DOMAIN}`));

    if (hasAdminClaim || isEnvSuperAdmin) {
      const profile = {
        uid: user.uid,
        email,
        displayName: user.displayName || 'Studio Admin',
        photoURL: user.photoURL || null,
        role: 'Super Admin'
      };

      setIsAdmin(true);
      setAdminProfile(profile);
      setAuthError(null);

      try {
        await setDoc(
          doc(db, 'admin_users', user.uid),
          {
            name: profile.displayName,
            email: profile.email,
            role: 'Super Admin',
            photoURL: profile.photoURL,
            lastLogin: serverTimestamp()
          },
          { merge: true }
        );
      } catch {
        // Ignore non-fatal profile sync issues
      }

      return true;
    }

    // Check Firestore admin_allowlist or admin_users for delegated studio admins
    try {
      const allowlistSnap = await getDoc(doc(db, 'admin_allowlist', email));
      if (allowlistSnap.exists()) {
        const allowData = allowlistSnap.data();
        const profile = {
          uid: user.uid,
          email,
          displayName: user.displayName || 'Studio Admin',
          photoURL: user.photoURL || null,
          role: allowData.role || 'Admin'
        };
        setIsAdmin(true);
        setAdminProfile(profile);
        setAuthError(null);
        return true;
      }

      const userSnap = await getDoc(doc(db, 'admin_users', user.uid));
      if (userSnap.exists()) {
        const data = userSnap.data();
        setIsAdmin(true);
        setAdminProfile({
          uid: user.uid,
          email,
          displayName: data.name || user.displayName || 'Studio Admin',
          photoURL: user.photoURL || null,
          role: data.role || 'Admin'
        });
        setAuthError(null);
        return true;
      }
    } catch {
      // Fail closed on read error
    }

    // Unauthorized account — fail closed without revealing allowed admin addresses
    setIsAdmin(false);
    setAdminProfile(null);
    setAuthError(`Access Denied: ${email} is not authorized to access LeoVantage Admin OS.`);
    await signOut(auth).catch(() => {});
    return false;
  };

  useEffect(() => {
    if (!isFirebaseConfigured || !auth) {
      setAuthError('Firebase configuration is missing. Check .env environment variables.');
      setLoading(false);
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setCurrentUser(user);
      if (user) {
        await checkAdminStatus(user);
      } else {
        setIsAdmin(false);
        setAdminProfile(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const loginWithGoogle = async () => {
    setAuthError(null);
    if (!isFirebaseConfigured || !auth) {
      const cfgErr = new Error('Firebase authentication is not configured. Check your .env file.');
      setAuthError(cfgErr.message);
      throw cfgErr;
    }

    try {
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({
        prompt: 'select_account'
      });
      const cred = await signInWithPopup(auth, provider);
      const isAuth = await checkAdminStatus(cred.user);
      if (!isAuth) {
        throw new Error(`Access Denied: ${cred.user.email} is not authorized to access LeoVantage Admin OS.`);
      }
      return cred.user;
    } catch (err) {
      if (err.code === 'auth/popup-closed-by-user') {
        setAuthError('Sign-in cancelled. Please click "Continue with Google" to log in.');
      } else if (err.code === 'auth/popup-blocked') {
        setAuthError('Popup blocked by browser. Please allow popups for this origin to sign in.');
      } else {
        setAuthError(err.message || 'Authentication failed. Please verify your Google account.');
      }
      throw err;
    }
  };

  const logout = async () => {
    setAuthError(null);
    if (auth) {
      await signOut(auth);
    }
    setCurrentUser(null);
    setIsAdmin(false);
    setAdminProfile(null);
  };

  const value = {
    currentUser,
    adminProfile,
    isAdmin,
    loading,
    authError,
    loginWithGoogle,
    logout
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

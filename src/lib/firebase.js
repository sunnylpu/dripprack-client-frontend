import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAnalytics, isSupported as isAnalyticsSupported } from 'firebase/analytics';
import {
  getAuth,
  GoogleAuthProvider,
  RecaptchaVerifier,
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  signInWithPhoneNumber,
  updateProfile,
  signOut
} from 'firebase/auth';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || 'AIzaSyAxrumEu-9rTpT7lTf5v4d32uiMCzc7i8o',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || 'dripprack-fa47c.firebaseapp.com',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || 'dripprack-fa47c',
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || 'dripprack-fa47c.firebasestorage.app',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '1085815269302',
  appId: import.meta.env.VITE_FIREBASE_APP_ID || '1:1085815269302:web:b002b14fff933e938d4317',
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID || 'G-XKX9TQSW7X'
};

export const firebaseApp = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
export const firebaseAuth = getAuth(firebaseApp);

export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

// Initialize Analytics only when supported by browser environment
if (typeof window !== 'undefined') {
  isAnalyticsSupported()
    .then((supported) => {
      if (supported) getAnalytics(firebaseApp);
    })
    .catch(() => {
      // Ignore analytics blockers gracefully
    });
}

export function createPhoneRecaptcha(containerId = 'recaptcha-container') {
  if (typeof window !== 'undefined' && window.__driprackRecaptcha) {
    try {
      window.__driprackRecaptcha.clear();
    } catch {
      // Ignore cleanup errors
    }
    window.__driprackRecaptcha = null;
  }

  if (typeof document !== 'undefined') {
    const container = document.getElementById(containerId);
    if (container) {
      container.innerHTML = '';
    }
  }

  const verifier = new RecaptchaVerifier(firebaseAuth, containerId, {
    size: 'invisible'
  });

  if (typeof window !== 'undefined') {
    window.__driprackRecaptcha = verifier;
  }

  return verifier;
}

export function clearPhoneRecaptcha() {
  if (typeof window !== 'undefined' && window.__driprackRecaptcha) {
    try {
      window.__driprackRecaptcha.clear();
    } catch {
      // Ignore cleanup errors
    }
    window.__driprackRecaptcha = null;
  }
}

export function mapFirebaseAuthError(err) {
  const code = err?.code || '';
  switch (code) {
    case 'auth/popup-closed-by-user':
      return 'Google sign-in window was closed before completing login.';
    case 'auth/popup-blocked':
      return 'Popup blocked by browser. Please allow popups for this site and retry.';
    case 'auth/unauthorized-domain':
      return 'Domain not yet authorized in Firebase Console (Authentication → Settings → Authorized domains).';
    case 'auth/email-already-in-use':
      return 'An account already exists for this email. Please sign in instead.';
    case 'auth/weak-password':
      return 'Password should be at least 6 characters long.';
    case 'auth/invalid-email':
      return 'Please enter a valid email address.';
    case 'auth/invalid-credential':
    case 'auth/user-not-found':
    case 'auth/wrong-password':
      return 'Invalid email or password. Please check your credentials.';
    case 'auth/invalid-phone-number':
      return 'Please enter a valid mobile number with country code (e.g. +91 9876543210).';
    case 'auth/invalid-verification-code':
      return 'Invalid 6-digit OTP code. Please verify and try again.';
    case 'auth/code-expired':
      return 'OTP code has expired. Please request a fresh code.';
    case 'auth/billing-not-enabled':
      return 'Phone SMS billing is not active on this Firebase project yet. Enable Blaze plan or add a test number in Firebase Console.';
    case 'auth/too-many-requests':
      return 'Too many attempts. Please wait a moment before trying again.';
    default:
      return err?.message || 'Authentication failed. Please try again.';
  }
}

export {
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  signInWithPhoneNumber,
  updateProfile,
  signOut
};

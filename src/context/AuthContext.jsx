import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { api, setAccessToken, clearAccessToken } from '../lib/apiClient.js';
import {
  firebaseAuth,
  googleProvider,
  createPhoneRecaptcha,
  clearPhoneRecaptcha,
  mapFirebaseAuthError,
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  signInWithPhoneNumber,
  updateProfile,
  signOut
} from '../lib/firebase.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  // Restore session silently via HttpOnly customerRefreshToken cookie on boot
  const restoreSession = useCallback(async () => {
    try {
      const sessionRes = await api.auth.getSession();
      const data = sessionRes?.data || sessionRes;
      if (data?.authenticated && data?.user) {
        if (data.accessToken) {
          setAccessToken(data.accessToken);
        }
        setUser(data.user);
      } else {
        clearAccessToken();
        setUser(null);
      }
    } catch {
      clearAccessToken();
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    restoreSession();
  }, [restoreSession]);

  const exchangeFirebaseSession = async (firebaseUser, fullName = '') => {
    const idToken = await firebaseUser.getIdToken(true);
    const parts = String(fullName || firebaseUser.displayName || '')
      .trim()
      .split(/\s+/)
      .filter(Boolean);
    const payload = { idToken };
    if (parts[0]) payload.firstName = parts[0].slice(0, 50);
    if (parts.slice(1).join(' ')) payload.lastName = parts.slice(1).join(' ').slice(0, 50);

    const res = await api.auth.firebaseLogin(payload);
    const token = res?.data?.accessToken;
    const currentUser = res?.data?.user;
    if (token) {
      setAccessToken(token);
      setUser(currentUser);
    }
    return currentUser;
  };

  const login = async (credentials) => {
    const res = await api.auth.login(credentials);
    const token = res?.data?.accessToken;
    const currentUser = res?.data?.user;
    if (token) {
      setAccessToken(token);
      setUser(currentUser);
    }
    return currentUser;
  };

  const register = async (credentials) => {
    const res = await api.auth.register(credentials);
    const token = res?.data?.accessToken;
    const currentUser = res?.data?.user;
    if (token) {
      setAccessToken(token);
      setUser(currentUser);
    }
    return currentUser;
  };

  const loginWithGoogle = async () => {
    try {
      const cred = await signInWithPopup(firebaseAuth, googleProvider);
      return await exchangeFirebaseSession(cred.user);
    } catch (err) {
      throw new Error(mapFirebaseAuthError(err));
    }
  };

  const loginWithFirebaseEmail = async ({ email, password, mode = 'login', name = '' }) => {
    try {
      if (mode === 'register') {
        const cred = await createUserWithEmailAndPassword(firebaseAuth, email.trim(), password);
        if (name.trim()) {
          await updateProfile(cred.user, { displayName: name.trim() }).catch(() => {});
        }
        return await exchangeFirebaseSession(cred.user, name);
      }

      try {
        const cred = await signInWithEmailAndPassword(firebaseAuth, email.trim(), password);
        return await exchangeFirebaseSession(cred.user);
      } catch (fbErr) {
        // Fallback to local backend credentials for accounts created prior to Firebase integration
        if (fbErr?.code === 'auth/user-not-found' || fbErr?.code === 'auth/invalid-credential') {
          try {
            return await login({ email: email.trim(), password });
          } catch {
            throw fbErr;
          }
        }
        throw fbErr;
      }
    } catch (err) {
      throw new Error(mapFirebaseAuthError(err));
    }
  };

  const sendFirebasePasswordReset = async (email) => {
    try {
      await sendPasswordResetEmail(firebaseAuth, email.trim());
    } catch (err) {
      throw new Error(mapFirebaseAuthError(err));
    }
  };

  const sendPhoneOtp = async (phoneNumber, containerId = 'recaptcha-container') => {
    try {
      const verifier = createPhoneRecaptcha(containerId);
      return await signInWithPhoneNumber(firebaseAuth, phoneNumber, verifier);
    } catch (err) {
      clearPhoneRecaptcha();
      throw new Error(mapFirebaseAuthError(err));
    }
  };

  const verifyPhoneOtp = async (confirmationResult, otpCode, fullName = '') => {
    try {
      const cred = await confirmationResult.confirm(otpCode.trim());
      clearPhoneRecaptcha();
      return await exchangeFirebaseSession(cred.user, fullName);
    } catch (err) {
      throw new Error(mapFirebaseAuthError(err));
    }
  };

  const logout = async () => {
    try {
      await api.auth.logout();
    } catch {
      // Ignore network errors on logout
    }
    try {
      await signOut(firebaseAuth);
    } catch {
      // Ignore Firebase sign-out errors
    } finally {
      clearAccessToken();
      setUser(null);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(user),
        isLoading,
        login,
        register,
        loginWithGoogle,
        loginWithFirebaseEmail,
        sendFirebasePasswordReset,
        sendPhoneOtp,
        verifyPhoneOtp,
        logout,
        restoreSession
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}


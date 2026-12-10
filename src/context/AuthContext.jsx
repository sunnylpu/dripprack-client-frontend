import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { api, setAccessToken, clearAccessToken } from '../lib/apiClient.js';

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

  const logout = async () => {
    try {
      await api.auth.logout();
    } catch {
      // Ignore network errors on logout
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


import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import * as SecureStore from 'expo-secure-store';
import API, { setAuthToken, setUnauthorizedHandler } from '../api/axios';

const AuthContext = createContext(null);

const TOKEN_KEY = 'dz_token';
const USER_KEY = 'dz_user';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [booting, setBooting] = useState(true); // نقرا الجلسة المحفوظة

  const logout = useCallback(async () => {
    setAuthToken(null);
    setToken(null);
    setUser(null);
    try {
      await SecureStore.deleteItemAsync(TOKEN_KEY);
      await SecureStore.deleteItemAsync(USER_KEY);
    } catch (e) {
      console.warn('SecureStore delete failed', e);
    }
  }, []);

  // استرجاع الجلسة عند فتح التطبيق
  useEffect(() => {
    (async () => {
      try {
        const [savedToken, savedUser] = await Promise.all([
          SecureStore.getItemAsync(TOKEN_KEY),
          SecureStore.getItemAsync(USER_KEY),
        ]);
        if (savedToken && savedUser) {
          setAuthToken(savedToken);
          setToken(savedToken);
          setUser(JSON.parse(savedUser));
        }
      } catch (e) {
        console.warn('Session restore failed', e);
      } finally {
        setBooting(false);
      }
    })();
  }, []);

  // إذا التوكن انتهى (401) نخرجو أوتوماتيك
  useEffect(() => {
    setUnauthorizedHandler(() => logout());
    return () => setUnauthorizedHandler(null);
  }, [logout]);

  const login = useCallback(async (email, password) => {
    const { data } = await API.post('/auth/login', { email, password });
    if (!data?.user || !data?.token) {
      throw new Error('Invalid server response');
    }

    setAuthToken(data.token);
    setToken(data.token);
    setUser(data.user);

    try {
      await SecureStore.setItemAsync(TOKEN_KEY, data.token);
      await SecureStore.setItemAsync(USER_KEY, JSON.stringify(data.user));
    } catch (e) {
      console.warn('SecureStore save failed', e); // الدخول يكمل حتى إذا الحفظ فشل
    }
    return data.user;
  }, []);

  const value = useMemo(
    () => ({ user, token, booting, login, logout }),
    [user, token, booting, login, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
};

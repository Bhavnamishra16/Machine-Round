import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { api } from './api';

const AuthContext = createContext(null);
const readUser = () => { try { return JSON.parse(sessionStorage.getItem('clarigo.user') || 'null'); } catch { return null; } };

export function AuthProvider({ children }) {
  const [user, setUser] = useState(readUser);
  const [checking, setChecking] = useState(Boolean(sessionStorage.getItem('clarigo.token')));
  useEffect(() => {
    const onUnauthorized = () => { setUser(null); setChecking(false); };
    window.addEventListener('clarigo:unauthorized', onUnauthorized);
    const token = sessionStorage.getItem('clarigo.token');
    if (token) api.get('/auth/me').then(({ data }) => {
      setUser(data.user);
      sessionStorage.setItem('clarigo.user', JSON.stringify(data.user));
      sessionStorage.setItem('clarigo.role', data.user.role);
    }).catch(() => {}).finally(() => setChecking(false));
    return () => window.removeEventListener('clarigo:unauthorized', onUnauthorized);
  }, []);
  const value = useMemo(() => ({ user, checking, login: (data) => {
    sessionStorage.setItem('clarigo.token', data.token);
    sessionStorage.setItem('clarigo.role', data.user.role);
    sessionStorage.setItem('clarigo.user', JSON.stringify(data.user));
    setUser(data.user);
  }, logout: () => {
    sessionStorage.removeItem('clarigo.token');
    sessionStorage.removeItem('clarigo.role');
    sessionStorage.removeItem('clarigo.user');
    setUser(null);
  } }), [user, checking]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() { return useContext(AuthContext); }

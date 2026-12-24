import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { getMe, login as loginRequest } from '../services/authService';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [restoreError, setRestoreError] = useState('');

  const restoreSession = useCallback(async () => {
    const token = localStorage.getItem('scm_token');
    setRestoreError('');
    if (!token) {
      setUser(null);
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      setUser(await getMe());
    } catch (error) {
      if ([401, 403].includes(error.response?.status)) {
        localStorage.removeItem('scm_token');
        setUser(null);
      } else {
        setRestoreError(error.response?.data?.message || 'Impossible de vérifier la session auprès de l’API.');
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { restoreSession(); }, [restoreSession]);

  const login = async (credentials) => {
    const data = await loginRequest(credentials);
    localStorage.setItem('scm_token', data.token);
    setRestoreError('');
    setUser(data.user);
    return data.user;
  };

  const logout = () => {
    localStorage.removeItem('scm_token');
    setUser(null);
    setRestoreError('');
  };

  return <AuthContext.Provider value={{ user, loading, restoreError, restoreSession, login, logout }}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);

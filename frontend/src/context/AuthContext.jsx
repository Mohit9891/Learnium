import { createContext, useContext, useEffect, useState } from 'react';
import api from '../api/axios';

const AuthContext = createContext(null);

const TOKEN_KEY = 'learnium_token';
const USER_KEY = 'learnium_user';

// The API sleeps on the free tier, so /auth/me can take tens of seconds on a
// cold start. We cache the last known user so the shell renders immediately
// instead of showing "Loading..." until the network wakes up.
function readCachedUser() {
  try {
    const raw = localStorage.getItem(USER_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() =>
    localStorage.getItem(TOKEN_KEY) ? readCachedUser() : null
  );
  // Only block the UI when we have a token but no cached profile to show.
  const [loading, setLoading] = useState(
    () => !!localStorage.getItem(TOKEN_KEY) && !readCachedUser()
  );

  // On first load, if a token exists in localStorage, verify it against /auth/me
  // and restore the user session — otherwise a page refresh would silently log
  // the user out even though their token is still valid. This runs in the
  // background when a cached profile is available.
  useEffect(() => {
    const token = localStorage.getItem(TOKEN_KEY);

    if (!token) {
      localStorage.removeItem(USER_KEY);
      setLoading(false);
      return;
    }

    api
      .get('/auth/me')
      .then((res) => {
        setUser(res.data.user);
        try {
          localStorage.setItem(USER_KEY, JSON.stringify(res.data.user));
        } catch {
          /* storage full/blocked — safe to ignore */
        }
      })
      .catch(() => {
        // token invalid/expired — clear it so we don't keep retrying
        localStorage.removeItem(TOKEN_KEY);
        localStorage.removeItem(USER_KEY);
        setUser(null);
      })
      .finally(() => setLoading(false));
  }, []);

  const login = (userData, token) => {
    localStorage.setItem(TOKEN_KEY, token);
    try {
      localStorage.setItem(USER_KEY, JSON.stringify(userData));
    } catch {
      /* storage full/blocked — safe to ignore */
    }
    setUser(userData);
    setLoading(false);
  };

  const logout = () => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    setUser(null);
  };

  const isAdmin = user?.role === 'admin';

  return (
    <AuthContext.Provider value={{ user, login, logout, loading, isAdmin }}>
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

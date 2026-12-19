import { createContext, useContext, useEffect, useState } from 'react';
import api from '../api/axios';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Remove credentials left by older versions; the browser now owns an
    // HttpOnly session cookie that JavaScript cannot read.
    localStorage.removeItem('learnium_token');
    localStorage.removeItem('learnium_user');
    let active = true;
    const expired = () => setUser(null);
    window.addEventListener('learnium:session-expired', expired);
    api.get('/auth/me')
      .then((res) => { if (active) setUser(res.data.user); })
      .catch(() => { if (active) setUser(null); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; window.removeEventListener('learnium:session-expired', expired); };
  }, []);

  const login = (userData) => { setUser(userData); setLoading(false); };
  const logout = async () => {
    try {
      await api.post('/auth/logout');
      setUser(null);
      return true;
    } catch {
      window.alert('Could not sign out. Please check your connection and try again.');
      return false;
    }
  };
  return (
    <AuthContext.Provider value={{ user, login, logout, loading, isAdmin: user?.role === 'admin' }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
}

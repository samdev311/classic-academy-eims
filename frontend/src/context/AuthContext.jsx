import { createContext, useContext, useState, useEffect } from 'react';
import api from '../api/client';
import { getAuthError } from '../utils/authErrors';

const AuthContext = createContext(null);

const mapProfile = (p) => ({
  userId: p.userId ?? p.user_id,
  username: p.username,
  email: p.email,
  role: p.role ?? p.role_name,
});

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const stored = localStorage.getItem('user');
    return stored ? JSON.parse(stored) : null;
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      setLoading(false);
      return;
    }
    api.get('/auth/profile')
      .then((res) => {
        const mapped = mapProfile(res.data.data);
        setUser(mapped);
        localStorage.setItem('user', JSON.stringify(mapped));
      })
      .catch(() => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        setUser(null);
      })
      .finally(() => setLoading(false));
  }, []);

  const login = async (username, password) => {
    try {
      const res = await api.post('/auth/login', { username: username.trim(), password });
      const { token, user: u } = res.data.data;
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(u));
      setUser(u);
      return { user: u, error: null };
    } catch (err) {
      const message = getAuthError(err, 'Login failed');
      const error = new Error(message);
      error.authMessage = message;
      throw error;
    }
  };

  const signup = async ({ username, email, password }) => {
    try {
      const res = await api.post('/auth/signup', {
        username: username.trim(),
        email: email.trim(),
        password,
      });
      return { success: true, message: res.data.message };
    } catch (err) {
      const message = getAuthError(err, 'Signup failed');
      const error = new Error(message);
      error.authMessage = message;
      throw error;
    }
  };

  const logout = async () => {
    try { await api.post('/auth/logout'); } catch { /* ignore */ }
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, signup, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);

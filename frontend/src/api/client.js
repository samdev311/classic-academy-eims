import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
});

const isAuthPage = () => {
  const path = window.location.pathname;
  return path.startsWith('/login') || path.startsWith('/signup');
};

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    const isLoginRequest = err.config?.url?.includes('/auth/login');
    const isSignupRequest = err.config?.url?.includes('/auth/signup');

    if (err.response?.status === 401 && !isLoginRequest && !isSignupRequest) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      if (!isAuthPage()) {
        window.location.href = '/login';
      }
    }
    return Promise.reject(err);
  }
);

export default api;

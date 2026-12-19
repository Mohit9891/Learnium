import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.PROD ? '/api' : (import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api'),
  withCredentials: true,
  headers: { 'X-Learnium-Request': '1' },
  // The API runs on Render's free tier, which sleeps when idle and can take
  // 30-60 s to wake, so allow a long timeout and retry GETs (see below).
  timeout: 60000,
});


api.interceptors.response.use(
  (res) => res,
  (err) => {
    // Retry GETs that failed with no response (timeout / server waking up).
    const cfg = err?.config;
    if (cfg && !err.response && (cfg.method || 'get').toLowerCase() === 'get') {
      cfg.__retries = (cfg.__retries || 0) + 1;
      if (cfg.__retries <= 2) {
        return new Promise((r) => setTimeout(r, 2000 * cfg.__retries)).then(() => api(cfg));
      }
    }
    // Clear the in-memory user when a protected request loses its session.
    // Skip /auth/me — AuthContext already handles that case.
    const status = err?.response?.status;
    const url = err?.config?.url || '';
    if (status === 401 && !url.includes('/auth/me')) {
      if (!url.startsWith('/auth/')) {
        window.dispatchEvent(new Event('learnium:session-expired'));
      }
    }
    return Promise.reject(err);
  }
);

export default api;

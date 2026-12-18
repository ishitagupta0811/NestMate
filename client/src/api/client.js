// api/client.js: ONE axios instance used for every request to our API.
// Interceptors are functions that run on every request / response automatically.
import axios from 'axios';

export const TOKEN_KEY = 'nestmate_token';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL, // e.g. http://localhost:5000/api
});

// 1. Before each request: attach the login token, if we have one
api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// 2. After each response: turn every error into the same simple shape
//    { status, code, message, details } so pages don't need to know axios internals.
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // No response at all = server is down or no internet
    if (!error.response) {
      return Promise.reject({
        status: 0,
        code: 'NETWORK_ERROR',
        message: "Can't reach the server. Check your connection.",
      });
    }

    const { status, data } = error.response;
    const hadToken = Boolean(error.config.headers?.Authorization);

    // Token expired or invalid -> log out and send the user to login,
    // remembering the page they were on (?next=...) to come back after.
    if (status === 401 && hadToken) {
      localStorage.removeItem(TOKEN_KEY);
      const next = encodeURIComponent(window.location.pathname + window.location.search);
      window.location.href = `/login?next=${next}`;
    }

    return Promise.reject({
      status,
      code: data?.error?.code || 'UNKNOWN_ERROR',
      message: data?.error?.message || 'Something went wrong',
      details: data?.error?.details,
    });
  }
);

export default api;

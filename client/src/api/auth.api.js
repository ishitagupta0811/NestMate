// api/auth.api.js: calls to /api/auth. Each returns the "data" part of the response.
import api from './client';

export const registerUser = (body) => api.post('/auth/register', body).then((res) => res.data.data);
export const loginUser = (body) => api.post('/auth/login', body).then((res) => res.data.data);
export const getMe = () => api.get('/auth/me').then((res) => res.data.data.user);

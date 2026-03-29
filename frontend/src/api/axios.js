// frontend/src/api/axios.js
// Central Axios instance — automatically attaches JWT to every request
// Import this everywhere instead of plain axios

import axios from 'axios';

const api = axios.create({
  baseURL: '/api/v1',   // Uses the proxy in package.json → http://localhost:5000
  headers: { 'Content-Type': 'application/json' },
});

// REQUEST interceptor — attach token before every request goes out
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// RESPONSE interceptor — if token expired, logout automatically
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default api;

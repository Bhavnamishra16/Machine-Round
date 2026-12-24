import axios from 'axios';

export const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api', headers: { 'Content-Type': 'application/json' } });

api.interceptors.request.use((config) => {
  const token = sessionStorage.getItem('clarigo.token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

let handlingUnauthorized = false;
api.interceptors.response.use((response) => response, (error) => {
  if (error.response?.status === 401 && !handlingUnauthorized) {
    handlingUnauthorized = true;
    sessionStorage.removeItem('clarigo.token');
    sessionStorage.removeItem('clarigo.role');
    sessionStorage.removeItem('clarigo.user');
    window.dispatchEvent(new Event('clarigo:unauthorized'));
    setTimeout(() => { handlingUnauthorized = false; }, 0);
  }
  return Promise.reject(error);
});

export function errorMessage(error) { return error.response?.data?.message || 'Something went wrong. Please try again.'; }
export function fieldErrors(error) { return error.response?.data?.errors || {}; }

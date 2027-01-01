import axios from 'axios';
import { API_BASE_URL, USE_MOCK } from 'config';
import { AUTH_EXPIRED_EVENT, AUTH_TOKEN_KEY } from 'utils/constants';
import mockAdapter from './mock/adapter';

// Single axios instance used by every service. Responses resolve to `response.data`.
const client = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
  ...(USE_MOCK ? { adapter: mockAdapter } : {})
});

client.interceptors.request.use((config) => {
  const token = localStorage.getItem(AUTH_TOKEN_KEY);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

client.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const isAuthCall = /\/auth\/(login|register)/.test(error.config?.url || '');
    if (error.response?.status === 401 && !isAuthCall && localStorage.getItem(AUTH_TOKEN_KEY)) {
      window.dispatchEvent(new Event(AUTH_EXPIRED_EVENT));
    }
    return Promise.reject(error);
  }
);

export function getErrorMessage(error, fallback = 'Something went wrong. Please try again.') {
  if (error?.code === 'ERR_NETWORK') return 'Cannot reach the server. Check your connection or that the API is running.';
  const msg = error?.response?.data?.message ?? error?.message;
  if (Array.isArray(msg)) return msg.join('. ');
  return typeof msg === 'string' && msg ? msg : fallback;
}

export default client;

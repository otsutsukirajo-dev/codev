import { Capacitor } from '@capacitor/core';

const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL
  ?? (import.meta.env.PROD ? 'https://tohana.onrender.com' : '')
).replace(/\/+$/, '');
const NATIVE_SESSION_KEY = 'tohana_session_token';

export function isNativePlatform() {
  return Capacitor.isNativePlatform();
}

export function setNativeSessionToken(token) {
  if (isNativePlatform()) localStorage.setItem(NATIVE_SESSION_KEY, token);
}

export function clearNativeSessionToken() {
  if (isNativePlatform()) localStorage.removeItem(NATIVE_SESSION_KEY);
}

export class ApiError extends Error {
  constructor(status, code, message) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
  }
}

export async function apiRequest(path, options = {}) {
  const headers = new Headers(options.headers);
  if (options.body !== undefined) headers.set('Content-Type', 'application/json');
  const nativePlatform = isNativePlatform();
  if (nativePlatform) {
    const token = localStorage.getItem(NATIVE_SESSION_KEY);
    if (token) headers.set('Authorization', `Bearer ${token}`);
  }

  const response = await fetch(`${API_BASE_URL}/api${path}`, {
    ...options,
    headers,
    credentials: nativePlatform ? 'omit' : 'include',
    body: options.body === undefined ? undefined : JSON.stringify(options.body),
  });
  const payload = response.status === 204 ? null : await response.json();

  if (!response.ok) {
    throw new ApiError(
      response.status,
      payload?.error ?? 'REQUEST_FAILED',
      payload?.message ?? 'La requête a échoué.',
    );
  }

  return payload?.data ?? payload;
}

export async function checkApiHealth(signal) {
  const response = await fetch(`${API_BASE_URL}/api/health`, { signal });
  if (!response.ok) throw new Error(`API health check failed (${response.status})`);
  return response.json();
}

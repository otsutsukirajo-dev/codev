import { Capacitor } from '@capacitor/core';

const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL?.trim()
  || (import.meta.env.PROD ? 'https://tohana.onrender.com' : '')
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

async function parseApiResponse(response) {
  if (response.status === 204) return null;

  const contentType = response.headers.get('content-type') ?? '';
  if (!contentType.toLowerCase().includes('json')) {
    throw new ApiError(
      response.status,
      'INVALID_API_RESPONSE',
      `Le serveur API a renvoyé une réponse non JSON (${response.status}). Vérifiez VITE_API_BASE_URL et le déploiement du backend.`,
    );
  }

  const body = await response.text();
  if (!body) return null;

  try {
    return JSON.parse(body);
  } catch (error) {
    if (!(error instanceof SyntaxError)) throw error;
    throw new ApiError(
      response.status,
      'INVALID_API_RESPONSE',
      `Le serveur API a renvoyé un JSON invalide (${response.status}). Vérifiez VITE_API_BASE_URL et le déploiement du backend.`,
    );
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
  const payload = await parseApiResponse(response);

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
  return parseApiResponse(response);
}

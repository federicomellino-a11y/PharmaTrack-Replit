const envBackendUrl = import.meta.env.VITE_BACKEND_URL || '';
const browserOrigin = typeof window !== 'undefined' ? window.location.origin : '';
const fallbackBackendUrl = import.meta.env.DEV ? browserOrigin : '';
const resolvedBackendUrl = (envBackendUrl || fallbackBackendUrl).replace(/\/$/, '');
const missingBackendSentinel = 'https://invalid.local';

if (!envBackendUrl && !import.meta.env.DEV) {
  console.error('VITE_BACKEND_URL is not configured. Rebuild the frontend with the correct backend URL before using production.');
}

export const BACKEND_URL = resolvedBackendUrl || missingBackendSentinel;
export const API = `${BACKEND_URL}/api`;

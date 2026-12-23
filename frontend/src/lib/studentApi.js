// Student-side API helper. Reads the real backend's { error: { message } } format.
export const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:4000/api';
export const USE_MOCK = process.env.NEXT_PUBLIC_USE_MOCK_DATA !== 'false';
export const TOKEN_KEY = 'cms_auth_token';
export const USER_KEY = 'cms_auth_user';

export class ApiError extends Error {
  constructor(message, status, code) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

export async function api(path, { method = 'GET', body, params } = {}) {
  const url = new URL(API_BASE.replace(/\/$/, '') + path);
  Object.entries(params || {}).forEach(([k, v]) => {
    if (v !== undefined && v !== '') url.searchParams.set(k, v);
  });
  const token = typeof window !== 'undefined' ? localStorage.getItem(TOKEN_KEY) : null;
  let res;
  try {
    res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json', ...(token && { Authorization: `Bearer ${token}` }) },
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError('Cannot reach the server. Check your connection and try again.', 0, 'NETWORK');
  }
  if (res.status === 204) return null;
  const json = await res.json().catch(() => null);
  if (!res.ok) {
    if (res.status === 401 && !path.startsWith('/auth/login') && typeof window !== 'undefined') {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(USER_KEY);
      window.location.assign('/login');
    }
    throw new ApiError(json?.error?.message || 'Something went wrong. Try again.', res.status, json?.error?.code);
  }
  return json;
}

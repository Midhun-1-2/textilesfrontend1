const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000/api';

const ACCESS_KEY = 'niya_access_token';
const REFRESH_KEY = 'niya_refresh_token';

export function getAccessToken() {
  return localStorage.getItem(ACCESS_KEY);
}

export function getRefreshToken() {
  return localStorage.getItem(REFRESH_KEY);
}

export function setTokens({ access, refresh } = {}) {
  if (access) localStorage.setItem(ACCESS_KEY, access);
  if (refresh) localStorage.setItem(REFRESH_KEY, refresh);
}

export function clearTokens() {
  localStorage.removeItem(ACCESS_KEY);
  localStorage.removeItem(REFRESH_KEY);
}

function firstErrorMessage(data) {
  if (!data || typeof data !== 'object') return null;
  const firstKey = Object.keys(data)[0];
  if (!firstKey) return null;
  const val = data[firstKey];
  if (Array.isArray(val)) return val[0];
  if (typeof val === 'string') return val;
  return null;
}

async function refreshAccessToken() {
  const refresh = getRefreshToken();
  if (!refresh) return false;
  try {
    const res = await fetch(`${API_BASE}/auth/token/refresh/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refresh }),
    });
    if (!res.ok) {
      clearTokens();
      return false;
    }
    const data = await res.json();
    // ROTATE_REFRESH_TOKENS is on server-side, so every refresh both issues a
    // new refresh token AND blacklists the one just used — losing the new one
    // here would make the next refresh submit an already-blacklisted token.
    setTokens({ access: data.access, refresh: data.refresh });
    return true;
  } catch {
    clearTokens();
    return false;
  }
}

export async function apiFetch(path, { method = 'GET', body, auth = true, _retried = false } = {}) {
  const isFormData = typeof FormData !== 'undefined' && body instanceof FormData;
  const headers = isFormData ? {} : { 'Content-Type': 'application/json' };
  if (auth) {
    const token = getAccessToken();
    if (token) headers.Authorization = `Bearer ${token}`;
  }

  let res;
  try {
    res = await fetch(`${API_BASE}${path}`, {
      method,
      headers,
      // FormData sets its own multipart Content-Type (with boundary) — the
      // browser only does this correctly if we don't set headers ourselves
      // and don't JSON-stringify the body.
      body: body === undefined ? undefined : isFormData ? body : JSON.stringify(body),
    });
  } catch {
    const error = new Error('Could not reach the server. Please check your connection and try again.');
    error.status = 0;
    throw error;
  }

  if (res.status === 401 && auth && !_retried) {
    const refreshed = await refreshAccessToken();
    if (refreshed) return apiFetch(path, { method, body, auth, _retried: true });
  }

  let data = null;
  try {
    data = await res.json();
  } catch {
    /* empty body, e.g. 205 on logout */
  }

  if (!res.ok) {
    const message = data?.detail || firstErrorMessage(data) || 'Something went wrong. Please try again.';
    const error = new Error(message);
    error.status = res.status;
    error.data = data;
    throw error;
  }

  return data;
}

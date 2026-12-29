const TOKEN_STORAGE_KEY = 'ayokerja_jwt_token';

export function resolveApiBaseUrl(env = import.meta.env) {
  const rawUrl = (env?.VITE_API_URL || '').trim().replace(/^['"]|['"]$/g, '').trim();
  const configuredUrl = rawUrl.replace(/\/$/, '');
  if (configuredUrl) {
    return configuredUrl;
  }
  if (env?.PROD) {
    return '';
  }
  return 'http://localhost:3000';
}

export function getAuthToken() {
  try {
    return localStorage.getItem(TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function setAuthToken(token) {
  try {
    if (token) {
      localStorage.setItem(TOKEN_STORAGE_KEY, token);
    } else {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
    }
  } catch {
    // Abaikan jika storage diblokir
  }
}

export async function apiRequest(path, options = {}) {
  const baseUrl = resolveApiBaseUrl();
  if (!baseUrl) {
    throw new Error(
      'VITE_API_URL belum dikonfigurasi pada environment production frontend.'
    );
  }

  const token = getAuthToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  const response = await fetch(`${baseUrl}${path}`, {
    ...options,
    headers,
  });

  let payload = null;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }

  if (!response.ok) {
    const message = Array.isArray(payload?.message)
      ? payload.message.join(', ')
      : payload?.message || `HTTP error ${response.status}`;
    const err = new Error(message);
    err.status = response.status;
    throw err;
  }

  return payload;
}

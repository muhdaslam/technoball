// Admin API client. The session token lives in localStorage so a phone stays signed in all day.

const TOKEN_KEY = 'tb-token';
const USER_KEY = 'tb-user';

export const session = {
  get token() { return localStorage.getItem(TOKEN_KEY); },
  get user() { return localStorage.getItem(USER_KEY) || ''; },
  save(token, user) { localStorage.setItem(TOKEN_KEY, token); localStorage.setItem(USER_KEY, user); },
  clear() { localStorage.removeItem(TOKEN_KEY); },
};

export class ApiError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}

let onUnauthorized = () => {};
export const setUnauthorizedHandler = (fn) => { onUnauthorized = fn; };

export async function api(path, body) {
  const token = session.token;
  const res = await fetch(path, {
    method: body ? 'POST' : 'GET',
    headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  const json = await res.json().catch(() => ({}));
  if (res.status === 401 && path !== '/api/login') onUnauthorized();
  if (!res.ok) throw new ApiError(res.status, json.error || `Request failed (${res.status})`);
  return json;
}

export const login = (user, password) => api('/api/login', { user, password });
export const logout = () => api('/api/admin/logout', {});
export const me = () => api('/api/admin/me');
export const matchAction = (id, action) => api(`/api/admin/match/${id}`, action);
export const setGroupOrder = (groupId, order) => api(`/api/admin/group/${groupId}/order`, { order });
export const changePassword = (current, next) => api('/api/admin/password', { current, next });

/** Download a protected file (JSON export or .db backup). */
export async function download(path) {
  const res = await fetch(path, { headers: { Authorization: `Bearer ${session.token}` } });
  if (!res.ok) throw new ApiError(res.status, 'Download failed');
  const name = (res.headers.get('Content-Disposition') || '').split('filename=')[1]?.replace(/"/g, '') || 'technoball-backup';
  const url = URL.createObjectURL(await res.blob());
  const a = Object.assign(document.createElement('a'), { href: url, download: name });
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}

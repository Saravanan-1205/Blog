if (location.protocol === 'file:') {
  location.replace(`http://localhost:5000/${location.pathname.split('/').pop()}${location.search}`);
}
const authStyles = document.createElement('link'); authStyles.rel = 'stylesheet'; authStyles.href = 'auth.css'; document.head.append(authStyles);
// The UI may be opened by a static dev server (for example VS Code Live Server).
// Keep all API requests pointed at the Express application rather than that server.
const API = `${location.protocol === 'https:' ? 'https' : 'http'}://localhost:5000/api`;
const getToken = () => sessionStorage.getItem('blogsphere_access_token');
const setToken = token => token ? sessionStorage.setItem('blogsphere_access_token', token) : sessionStorage.removeItem('blogsphere_access_token');
async function request(path, options = {}) {
  const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) };
  const token = getToken(); if (token) headers.Authorization = `Bearer ${token}`;
  let response = await fetch(`${API}${path}`, { ...options, headers, credentials: 'include' });
  if (response.status === 401 && path !== '/auth/refresh' && path !== '/auth/login') { const refreshed = await fetch(`${API}/auth/refresh`, { method: 'POST', credentials: 'include' }); if (refreshed.ok) { const data = await refreshed.json(); setToken(data.accessToken); headers.Authorization = `Bearer ${data.accessToken}`; response = await fetch(`${API}${path}`, { ...options, headers, credentials: 'include' }); } }
  const data = response.status === 204 ? null : await response.json().catch(() => ({})); if (!response.ok) throw new Error(data.message || 'Something went wrong.'); return data;
}
async function restoreSession() {
  // A newly logged-in user already has a valid short-lived access token. Verify it
  // before attempting cookie refresh, which may be unavailable on a separate dev origin.
  if (getToken()) {
    try { return (await request('/auth/profile')).user; } catch { setToken(null); }
  }
  try { const data = await request('/auth/refresh', { method: 'POST' }); setToken(data.accessToken); return data.user; } catch { setToken(null); return null; }
}
window.BlogSphere = { request, getToken, setToken, restoreSession };
if (location.pathname.endsWith('/login.html') && new URLSearchParams(location.search).has('registered')) {
  const message = document.querySelector('#form-error');
  if (message) { message.style.color = '#42752c'; message.textContent = 'Account created successfully. You can log in now.'; }
}

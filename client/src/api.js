const BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
export async function apiRequest(path, options = {}) {
  const headers = { 'Content-Type':'application/json', ...(options.headers || {}) };
  const token = localStorage.getItem('wap_token');
  if (token) headers.Authorization = `Bearer ${token}`;
  let response;
  try {
    response = await fetch(`${BASE}${path}`, { ...options, headers });
  } catch (error) {
    if (error instanceof TypeError) {
      throw new Error('Unable to reach the portal server. Check that the backend is running and try again.');
    }
    throw error;
  }
  const data = await response.json().catch(() => ({}));
  if (response.status === 401 && token && !path.startsWith('/auth/login')) {
    localStorage.removeItem('wap_token');
    localStorage.removeItem('wap_admin');
    window.dispatchEvent(new Event('wap-session-expired'));
    throw new Error('Your session has expired. Please sign in again.');
  }
  if (!response.ok) throw new Error(data.message || 'Request failed');
  return data;
}

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';
const SESSION_EXPIRED_EVENT = 'inovaclean:session-expired';

export function getToken() {
  return localStorage.getItem('inovaclean_token');
}

export async function api<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getToken();
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {}),
    },
  });
  if (!response.ok) {
    const detail = await response.json().catch(() => ({}));
    if (response.status === 401) {
      localStorage.removeItem('inovaclean_token');
      localStorage.removeItem('inovaclean_user');
      window.dispatchEvent(new Event(SESSION_EXPIRED_EVENT));
    }
    throw new Error(detail.detail || 'A aparut o eroare');
  }
  return response.json();
}

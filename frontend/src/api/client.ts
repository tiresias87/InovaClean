// Online (Vercel) serverul ruleaza pe acelasi domeniu, sub /api (vezi vercel.json).
// localhost:8000 se foloseste doar cand aplicatia ruleaza local, in modul de dezvoltare.
const API_URL = import.meta.env.VITE_API_URL || (import.meta.env.DEV ? 'http://localhost:8000/api' : '/api');
const SESSION_EXPIRED_EVENT = 'inovaclean:session-expired';

export function getToken() {
  return localStorage.getItem('inovaclean_token');
}

export async function api<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getToken();
  let response: Response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(options.headers || {}),
      },
    });
  } catch {
    throw new Error(`Serverul nu raspunde (${API_URL}). Verifica conexiunea sau adresa serverului.`);
  }
  if (!response.ok) {
    const detail = await response.json().catch(() => ({}));
    if (response.status === 401) {
      localStorage.removeItem('inovaclean_token');
      localStorage.removeItem('inovaclean_user');
      window.dispatchEvent(new Event(SESSION_EXPIRED_EVENT));
    }
    throw new Error(detail.detail || `A aparut o eroare (cod ${response.status})`);
  }
  return response.json();
}

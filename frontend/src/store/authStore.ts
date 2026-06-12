import type { User } from '../types';

export function loadUser(): User | null {
  const raw = localStorage.getItem('inovaclean_user');
  return raw ? JSON.parse(raw) : null;
}

export function saveSession(token: string, user: User) {
  localStorage.setItem('inovaclean_token', token);
  localStorage.setItem('inovaclean_user', JSON.stringify(user));
}

export function clearSession() {
  localStorage.removeItem('inovaclean_token');
  localStorage.removeItem('inovaclean_user');
}


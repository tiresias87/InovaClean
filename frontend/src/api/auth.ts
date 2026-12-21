import { api } from './client';
import type { User } from '../types';

export async function login(email: string, password: string) {
  return api<{ access_token: string; user: User }>('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
}

export async function me() {
  return api<User>('/auth/me');
}


export async function setupStatus() {
  return api<{ needs_setup: boolean }>('/setup/status');
}

export async function runSetup(full_name: string, email: string, password: string) {
  return api<{ status: string }>('/setup', {
    method: 'POST',
    body: JSON.stringify({ full_name, email, password }),
  });
}

export async function forgotPassword(email: string) {
  return api<{ detail: string }>('/auth/forgot-password', { method: 'POST', body: JSON.stringify({ email }) });
}

export async function resetPassword(token: string, new_password: string) {
  return api<{ detail: string }>('/auth/reset-password', { method: 'POST', body: JSON.stringify({ token, new_password }) });
}

export async function changePassword(current_password: string, new_password: string) {
  return api<{ detail: string; access_token?: string }>('/auth/change-password', { method: 'POST', body: JSON.stringify({ current_password, new_password }) });
}

export async function logoutAllDevices() {
  return api<{ detail: string }>('/auth/logout-all', { method: 'POST' });
}

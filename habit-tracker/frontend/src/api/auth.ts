import { api, setAccessToken } from './client';
import type { User } from '../types';

interface AuthResponse {
  user: User;
  accessToken: string;
}

export async function register(email: string, password: string, name: string) {
  const response = await api.post<AuthResponse>('/auth/register', { email, password, name });
  if (response.success && response.data) {
    setAccessToken(response.data.accessToken);
  }
  return response;
}

export async function login(email: string, password: string) {
  const response = await api.post<AuthResponse>('/auth/login', { email, password });
  if (response.success && response.data) {
    setAccessToken(response.data.accessToken);
  }
  return response;
}

export async function logout() {
  const response = await api.post('/auth/logout');
  setAccessToken(null);
  return response;
}

export async function refreshToken() {
  const response = await api.post<{ accessToken: string }>('/auth/refresh');
  if (response.success && response.data) {
    setAccessToken(response.data.accessToken);
  }
  return response;
}

export async function getCurrentUser() {
  return api.get<User>('/auth/me');
}

export async function updateProfile(data: { name?: string; timezone?: string; avatarUrl?: string | null }) {
  return api.put<User>('/auth/profile', data);
}

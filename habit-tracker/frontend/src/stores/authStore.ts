import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { User } from '../types';
import * as authApi from '../api/auth';
import { setAccessToken } from '../api/client';

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  login: (email: string, password: string) => Promise<boolean>;
  register: (email: string, password: string, name: string) => Promise<boolean>;
  logout: () => Promise<void>;
  checkAuth: () => Promise<void>;
  updateProfile: (data: { name?: string; timezone?: string; avatarUrl?: string | null }) => Promise<boolean>;
  clearError: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      isAuthenticated: false,
      isLoading: true,
      error: null,

      login: async (email: string, password: string) => {
        set({ isLoading: true, error: null });
        const response = await authApi.login(email, password);
        if (response.success && response.data) {
          set({
            user: response.data.user,
            isAuthenticated: true,
            isLoading: false,
          });
          return true;
        }
        set({ isLoading: false, error: response.error || 'Login failed' });
        return false;
      },

      register: async (email: string, password: string, name: string) => {
        set({ isLoading: true, error: null });
        const response = await authApi.register(email, password, name);
        if (response.success && response.data) {
          set({
            user: response.data.user,
            isAuthenticated: true,
            isLoading: false,
          });
          return true;
        }
        set({ isLoading: false, error: response.error || 'Registration failed' });
        return false;
      },

      logout: async () => {
        await authApi.logout();
        setAccessToken(null);
        set({ user: null, isAuthenticated: false });
      },

      checkAuth: async () => {
        set({ isLoading: true });
        const refreshResponse = await authApi.refreshToken();
        if (refreshResponse.success) {
          const userResponse = await authApi.getCurrentUser();
          if (userResponse.success && userResponse.data) {
            set({
              user: userResponse.data,
              isAuthenticated: true,
              isLoading: false,
            });
            return;
          }
        }
        set({ user: null, isAuthenticated: false, isLoading: false });
      },

      updateProfile: async (data) => {
        const response = await authApi.updateProfile(data);
        if (response.success && response.data) {
          set({ user: response.data });
          return true;
        }
        set({ error: response.error || 'Failed to update profile' });
        return false;
      },

      clearError: () => set({ error: null }),
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({ user: state.user, isAuthenticated: state.isAuthenticated }),
    }
  )
);

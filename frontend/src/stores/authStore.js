import { create } from 'zustand';
import { authService } from '../services/authService.js';

const getSavedUser = () => {
  try {
    const raw = localStorage.getItem('user');
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

export const useAuthStore = create((set) => ({
  user: getSavedUser(),
  accessToken: localStorage.getItem('accessToken') || localStorage.getItem('token') || null,
  refreshToken: localStorage.getItem('refreshToken') || null,
  token: localStorage.getItem('accessToken') || localStorage.getItem('token') || null,
  isAuthenticated: !!(localStorage.getItem('accessToken') || localStorage.getItem('token')),
  isLoading: false,
  error: null,

  login: async (credentials) => {
    set({ isLoading: true, error: null });
    try {
      const response = await authService.login(credentials);
      const { user, accessToken, refreshToken, token } = response.data;
      const effectiveToken = accessToken || token;

      localStorage.setItem('accessToken', effectiveToken);
      localStorage.setItem('token', effectiveToken); // Backward compatibility
      if (refreshToken) {
        localStorage.setItem('refreshToken', refreshToken);
      }
      localStorage.setItem('user', JSON.stringify(user));

      set({
        user,
        accessToken: effectiveToken,
        refreshToken: refreshToken || null,
        token: effectiveToken,
        isAuthenticated: true,
        isLoading: false,
        error: null,
      });
      return true;
    } catch (err) {
      set({ error: err.message, isLoading: false });
      throw err;
    }
  },

  register: async (userData) => {
    set({ isLoading: true, error: null });
    try {
      const response = await authService.register(userData);
      const { user, accessToken, refreshToken, token } = response.data;
      const effectiveToken = accessToken || token;

      localStorage.setItem('accessToken', effectiveToken);
      localStorage.setItem('token', effectiveToken); // Backward compatibility
      if (refreshToken) {
        localStorage.setItem('refreshToken', refreshToken);
      }
      localStorage.setItem('user', JSON.stringify(user));

      set({
        user,
        accessToken: effectiveToken,
        refreshToken: refreshToken || null,
        token: effectiveToken,
        isAuthenticated: true,
        isLoading: false,
        error: null,
      });
      return true;
    } catch (err) {
      set({ error: err.message, isLoading: false });
      throw err;
    }
  },

  logout: async () => {
    const refreshToken = localStorage.getItem('refreshToken');
    if (refreshToken) {
      try {
        // Revoke token on server to block it
        await authService.logout(refreshToken);
      } catch {
        // Silently ignore network failure on logout
      }
    }

    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('token');
    localStorage.removeItem('user');

    set({
      user: null,
      accessToken: null,
      refreshToken: null,
      token: null,
      isAuthenticated: false,
      error: null,
    });
  },

  deleteAccount: async () => {
    set({ isLoading: true, error: null });
    try {
      await authService.deleteAccount();
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      set({
        user: null,
        accessToken: null,
        refreshToken: null,
        token: null,
        isAuthenticated: false,
        isLoading: false,
        error: null,
      });
      return true;
    } catch (err) {
      set({ error: err.message, isLoading: false });
      throw err;
    }
  },

  checkAuth: async () => {
    const token = localStorage.getItem('accessToken') || localStorage.getItem('token');
    const refreshToken = localStorage.getItem('refreshToken');

    if (!token && !refreshToken) {
      set({ user: null, accessToken: null, refreshToken: null, token: null, isAuthenticated: false });
      return;
    }

    try {
      const response = await authService.getMe();
      const user = response.data.user;
      localStorage.setItem('user', JSON.stringify(user));
      set({ user, isAuthenticated: true });
    } catch {
      // If token expired but refreshToken exists, try refreshing
      if (refreshToken) {
        try {
          const refreshRes = await authService.refreshToken(refreshToken);
          const { accessToken: newAccessToken, refreshToken: newRefreshToken, user } = refreshRes.data;

          localStorage.setItem('accessToken', newAccessToken);
          localStorage.setItem('token', newAccessToken);
          if (newRefreshToken) {
            localStorage.setItem('refreshToken', newRefreshToken);
          }
          if (user) {
            localStorage.setItem('user', JSON.stringify(user));
          }

          set({
            user,
            accessToken: newAccessToken,
            refreshToken: newRefreshToken || refreshToken,
            token: newAccessToken,
            isAuthenticated: true,
          });
          return;
        } catch {
          // Refresh failed
        }
      }

      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      set({ user: null, accessToken: null, refreshToken: null, token: null, isAuthenticated: false });
    }
  },
}));

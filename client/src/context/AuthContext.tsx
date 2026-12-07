import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { apiRequest, getStoredToken, setStoredToken } from '../services/api';
import { isFirebaseClientConfigured, signInWithGoogleFirebase } from '../services/firebase';
import type { NotificationItem, SystemStatus, User, UserRole } from '../types';

interface AuthResponse {
  token?: string;
  user: User;
  notifications: NotificationItem[];
  favorites: string[];
  recentViews: string[];
}

interface AuthContextValue {
  user: User | null;
  notifications: NotificationItem[];
  favorites: string[];
  recentViews: string[];
  systemStatus: SystemStatus | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string, role: UserRole) => Promise<void>;
  loginWithGoogle: (role?: UserRole) => Promise<{ authMode: string }>;
  logout: () => void;
  toggleFavorite: (slug: string) => Promise<boolean>;
  markNotificationsRead: () => Promise<void>;
  updateProfile: (payload: Partial<User>) => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [recentViews, setRecentViews] = useState<string[]>([]);
  const [systemStatus, setSystemStatus] = useState<SystemStatus | null>(null);
  const [loading, setLoading] = useState(true);

  const applySession = useCallback((data: AuthResponse) => {
    if (data.token) {
      setStoredToken(data.token);
    }
    setUser(data.user);
    setNotifications(data.notifications || []);
    setFavorites(data.favorites || []);
    setRecentViews(data.recentViews || []);
  }, []);

  const refreshUser = useCallback(async () => {
    const token = getStoredToken();
    if (!token) {
      setUser(null);
      setLoading(false);
      return;
    }
    try {
      const data = await apiRequest<AuthResponse>('/api/auth/me');
      applySession(data);
    } catch {
      setStoredToken(null);
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, [applySession]);

  useEffect(() => {
    apiRequest<SystemStatus>('/api/status')
      .then(setSystemStatus)
      .catch(() => {});
    refreshUser();
  }, [refreshUser]);

  const login = async (email: string, password: string) => {
    const data = await apiRequest<AuthResponse>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    applySession(data);
  };

  const register = async (name: string, email: string, password: string, role: UserRole) => {
    const data = await apiRequest<AuthResponse>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({ name, email, password, role }),
    });
    applySession(data);
  };

  const loginWithGoogle = async (role: UserRole = 'Student') => {
    let payload: { idToken?: string; email?: string; name?: string; role: UserRole } = { role };
    if (isFirebaseClientConfigured) {
      const fb = await signInWithGoogleFirebase();
      if (fb) {
        payload = { idToken: fb.idToken, email: fb.email, name: fb.name, role };
      }
    }
    const data = await apiRequest<AuthResponse & { authMode?: string }>('/api/auth/google', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    applySession(data);
    return { authMode: data.authMode || 'demo' };
  };

  const logout = () => {
    setStoredToken(null);
    setUser(null);
    setNotifications([]);
    setFavorites([]);
    setRecentViews([]);
  };

  const toggleFavorite = async (slug: string) => {
    const res = await apiRequest<{ isFavorite: boolean; favorites: string[] }>(
      `/api/universities/${slug}/favorite`,
      { method: 'POST' }
    );
    setFavorites(res.favorites);
    return res.isFavorite;
  };

  const markNotificationsRead = async () => {
    const res = await apiRequest<{ notifications: NotificationItem[] }>('/api/auth/notifications/read', {
      method: 'PATCH',
    });
    setNotifications(res.notifications || []);
  };

  const updateProfile = async (payload: Partial<User>) => {
    const data = await apiRequest<AuthResponse>('/api/auth/profile', {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
    applySession(data);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        notifications,
        favorites,
        recentViews,
        systemStatus,
        loading,
        login,
        register,
        loginWithGoogle,
        logout,
        toggleFavorite,
        markNotificationsRead,
        updateProfile,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}

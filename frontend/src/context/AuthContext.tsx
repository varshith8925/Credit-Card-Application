import { useCallback, useEffect, useState, type ReactNode } from 'react';
import { authApi } from '@/api/authApi';
import {
  refreshSessionWithStoredToken,
  registerSessionExpiredHandler,
  tokenStore,
} from '@/api/axiosInstance';
import type { LoginRequest, UserResponse } from '@/types/api';
import { AuthContext } from './authContextValue';

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserResponse | null>(null);
  const [isInitializing, setIsInitializing] = useState(true);

  const clearSession = useCallback(() => {
    tokenStore.clear();
    setUser(null);
  }, []);

  useEffect(() => {
    const unregister = registerSessionExpiredHandler(() => {
      setUser(null);
    });
    return unregister;
  }, []);

  useEffect(() => {
    let active = true;

    async function restoreSession() {
      const storedRefresh = tokenStore.getRefreshToken();
      if (!storedRefresh) {
        if (active) setIsInitializing(false);
        return;
      }

      const accessToken = await refreshSessionWithStoredToken();
      if (!accessToken) {
        if (active) {
          clearSession();
          setIsInitializing(false);
        }
        return;
      }

      try {
        const currentUser = await authApi.me();
        if (active) {
          setUser(currentUser);
        }
      } catch {
        if (active) {
          clearSession();
        }
      } finally {
        if (active) {
          setIsInitializing(false);
        }
      }
    }

    void restoreSession();
    return () => {
      active = false;
    };
  }, [clearSession]);

  const login = useCallback(async (credentials: LoginRequest): Promise<UserResponse> => {
    const response = await authApi.login(credentials);
    tokenStore.setAccessToken(response.accessToken);
    tokenStore.setRefreshToken(response.refreshToken);
    setUser(response.user);
    return response.user;
  }, []);

  const logout = useCallback(async (): Promise<void> => {
    const refreshToken = tokenStore.getRefreshToken();
    try {
      if (refreshToken && tokenStore.getAccessToken()) {
        await authApi.logout({ refreshToken });
      }
    } catch {
      // Clear local session even if backend revocation fails
    } finally {
      clearSession();
    }
  }, [clearSession]);

  const refreshUser = useCallback(async (): Promise<UserResponse | null> => {
    try {
      const currentUser = await authApi.me();
      setUser(currentUser);
      return currentUser;
    } catch {
      return null;
    }
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: user !== null,
        isInitializing,
        login,
        logout,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

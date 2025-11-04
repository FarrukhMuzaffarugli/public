import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { api, extractError } from "../lib/api";
import {
  clearTokens,
  getAccessToken,
  getRefreshToken,
  saveAccessToken,
  saveTokens,
} from "../lib/storage";
import type { User } from "../types/api";

type AuthContextValue = {
  user: User | null;
  loading: boolean;
  accessToken: string | null;
  refreshToken: string | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  refreshAccessToken: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [accessToken, setAccessTokenState] = useState<string | null>(getAccessToken());
  const [refreshToken, setRefreshTokenState] = useState<string | null>(getRefreshToken());

  const fetchProfile = useCallback(async () => {
    try {
      const response = await api.get<User>("/auth/me");
      setUser(response.data);
    } catch (error) {
      const err = extractError(error);
      if (err.status === 401) {
        clearTokens();
        setUser(null);
        setAccessTokenState(null);
        setRefreshTokenState(null);
      }
    }
  }, []);

  useEffect(() => {
    const initialize = async () => {
      if (!accessToken || !refreshToken) {
        setLoading(false);
        return;
      }

      await fetchProfile();
      setLoading(false);
    };

    void initialize();
  }, [accessToken, refreshToken, fetchProfile]);

  const login = useCallback(async (email: string, password: string) => {
    const { data: tokens } = await api.post<{ access: string; refresh: string }>(
      "/auth/login",
      {
        email,
        password,
      }
    );

    saveTokens(tokens.access, tokens.refresh);
    setAccessTokenState(tokens.access);
    setRefreshTokenState(tokens.refresh);
    await fetchProfile();
  }, [fetchProfile]);

  const refreshAccessToken = useCallback(async () => {
    if (!refreshToken) {
      throw new Error("Refresh token missing");
    }

    const { data } = await api.post<{ access: string }>("/auth/refresh", {
      refresh: refreshToken,
    });

    saveAccessToken(data.access);
    setAccessTokenState(data.access);
  }, [refreshToken]);

  const logout = useCallback(() => {
    clearTokens();
    setUser(null);
    setAccessTokenState(null);
    setRefreshTokenState(null);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      loading,
      accessToken,
      refreshToken,
      login,
      logout,
      refreshAccessToken,
    }),
    [user, loading, accessToken, refreshToken, login, logout, refreshAccessToken]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuthContext = (): AuthContextValue => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuthContext must be used within AuthProvider");
  }

  return context;
};

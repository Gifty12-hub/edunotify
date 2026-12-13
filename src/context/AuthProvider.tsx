import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import { getCurrentUser } from "../api/authApi";
import { ApiError } from "../lib/api";
import type { AuthTokens, User } from "../types/auth";
import { AuthContext, type AuthContextValue } from "./auth-context";

interface StoredSession {
  user: User;
  tokens: AuthTokens;
}

const STORAGE_KEY = "edunotify_session";

function readStoredSession(): StoredSession | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as StoredSession) : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSessionState] = useState<StoredSession | null>(() => readStoredSession());
  const [isLoading, setIsLoading] = useState(() => Boolean(readStoredSession()?.tokens?.accessToken));

  useEffect(() => {
    const stored = readStoredSession();
    if (!stored?.tokens?.accessToken) return;

    let active = true;
    getCurrentUser()
      .then(({ user }) => {
        if (!active) return;
        const refreshed = { user, tokens: stored.tokens };
        localStorage.setItem(STORAGE_KEY, JSON.stringify(refreshed));
        setSessionState(refreshed);
      })
      .catch((error: unknown) => {
        if (!active) return;
        if (error instanceof ApiError && error.status === 401) {
          localStorage.removeItem(STORAGE_KEY);
          setSessionState(null);
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => { active = false; };
  }, []);

  const setSession = useCallback((user: User, tokens: AuthTokens) => {
    const next: StoredSession = { user, tokens };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    setSessionState(next);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setSessionState(null);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user: session?.user ?? null,
      tokens: session?.tokens ?? null,
      isAuthenticated: session !== null,
      isLoading,
      setSession,
      logout,
    }),
    [session, isLoading, setSession, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

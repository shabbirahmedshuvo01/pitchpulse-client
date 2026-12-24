"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { api, ApiError } from "@/lib/api";
import type { User } from "@/lib/types";

interface AuthContextValue {
  user: User | null;
  isLoading: boolean;
  error: string | null;
  refreshUser: () => Promise<User | null>;
  logout: () => Promise<void>;
  setUser: (user: User | null) => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

interface MeResponse {
  user?: User;
  data?: User;
}

function extractUser(response: User | MeResponse | null): User | null {
  if (!response) return null;
  if ("email" in response && "role" in response) {
    return response;
  }
  if ("user" in response && response.user) {
    return response.user;
  }
  if ("data" in response && response.data) {
    return response.data;
  }
  return null;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadUser = useCallback(async (): Promise<User | null> => {
    try {
      const response = await api.get<User | MeResponse>("/api/auth/me");
      const currentUser = extractUser(response);
      setUser(currentUser);
      setError(null);
      return currentUser;
    } catch (err) {
      if (err instanceof ApiError && (err.status === 401 || err.status === 403)) {
        setUser(null);
        setError(null);
        return null;
      }
      // If backend is offline during initial frontend scaffolding, treat as unauthenticated
      setUser(null);
      setError(
        err instanceof Error ? err.message : "Unable to verify session."
      );
      return null;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const refreshUser = useCallback(async (): Promise<User | null> => {
    setIsLoading(true);
    setError(null);
    return loadUser();
  }, [loadUser]);

  const logout = useCallback(async () => {
    try {
      await api.post("/api/auth/logout");
    } catch {
      // Clear local state even if the logout endpoint fails
    } finally {
      setUser(null);
    }
  }, []);

  useEffect(() => {
    let active = true;

    api
      .get<User | MeResponse>("/api/auth/me")
      .then((response) => {
        if (!active) return;
        setUser(extractUser(response));
        setError(null);
      })
      .catch((err) => {
        if (!active) return;
        if (
          err instanceof ApiError &&
          (err.status === 401 || err.status === 403)
        ) {
          setUser(null);
          setError(null);
        } else {
          setUser(null);
          setError(
            err instanceof Error ? err.message : "Unable to verify session."
          );
        }
      })
      .finally(() => {
        if (active) {
          setIsLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        error,
        refreshUser,
        logout,
        setUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}

"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { api, ApiError, clearAuthToken, setAuthToken } from "@/lib/api";
import { normalizeRole, type User } from "@/lib/types";

interface AuthContextValue {
  user: User | null;
  isLoading: boolean;
  error: string | null;
  refreshUser: () => Promise<User | null>;
  logout: () => Promise<void>;
  setUser: (user: User | null) => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

interface RawUser {
  id?: string;
  _id?: string;
  name?: string;
  email?: string;
  role?: string;
  isBlocked?: boolean;
  status?: string;
  avatarUrl?: string | null;
}

interface MeResponse {
  user?: RawUser;
  data?: RawUser | { user?: RawUser };
}

export function extractNormalizedUser(response: unknown): User | null {
  if (!response || typeof response !== "object") return null;

  let raw: RawUser | undefined;
  const obj = response as RawUser & MeResponse;

  if (obj.email && obj.role) {
    raw = obj;
  } else if (obj.user && obj.user.email) {
    raw = obj.user;
  } else if (obj.data && typeof obj.data === "object") {
    if ("email" in obj.data && obj.data.email) {
      raw = obj.data as RawUser;
    } else if ("user" in obj.data && obj.data.user) {
      raw = obj.data.user;
    }
  }

  if (!raw || !raw.email) return null;

  return {
    id: raw.id || raw._id || "",
    name: raw.name || raw.email.split("@")[0] || "User",
    email: raw.email,
    role: normalizeRole(raw.role),
    rawRole: raw.role,
    isBlocked: raw.isBlocked,
    status: raw.status,
    avatarUrl: raw.avatarUrl ?? null,
  };
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refreshUser = useCallback(async (): Promise<User | null> => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await api.get<unknown>("/api/auth/me");
      const currentUser = extractNormalizedUser(response);
      setUser(currentUser);
      return currentUser;
    } catch (err) {
      if (err instanceof ApiError && (err.status === 401 || err.status === 403)) {
        setUser(null);
        return null;
      }
      setUser(null);
      setError(
        err instanceof Error ? err.message : "Unable to verify session."
      );
      return null;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const logout = useCallback(async () => {
    try {
      await api.post("/api/auth/logout");
    } catch {
      // Clear local state even if the logout endpoint fails
    } finally {
      clearAuthToken();
      setUser(null);
    }
  }, []);

  useEffect(() => {
    let active = true;

    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const tokenFromUrl = params.get("token");
      if (tokenFromUrl) {
        setAuthToken(tokenFromUrl);
        params.delete("token");
        const remaining = params.toString();
        const cleanUrl = `${window.location.pathname}${
          remaining ? `?${remaining}` : ""
        }${window.location.hash}`;
        window.history.replaceState({}, "", cleanUrl);
      }
    }

    api
      .get<unknown>("/api/auth/me")
      .then((response) => {
        if (!active) return;
        setUser(extractNormalizedUser(response));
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

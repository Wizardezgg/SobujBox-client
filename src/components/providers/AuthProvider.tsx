"use client";

import * as React from "react";
import { API_BASE_URL, apiFetch, getStoredToken, setStoredToken } from "@/lib/api";
import type { User } from "@/lib/types";

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  loginWithCredentials: (
    email: string,
    password: string
  ) => Promise<{ ok: boolean; error?: string; user?: User }>;
  registerAccount: (payload: {
    name: string;
    email: string;
    password: string;
    phone: string;
    district: string;
    role: "user" | "operator";
    farmName?: string;
  }) => Promise<{ ok: boolean; error?: string; user?: User }>;
  loginWithGoogle: (callbackPath?: string) => Promise<void>;
  refreshUser: () => Promise<User | null>;
  updateProfile: (
    patch: Partial<Pick<User, "name" | "image" | "phone" | "district" | "address" | "farmName">>
  ) => Promise<{ ok: boolean; error?: string }>;
  logout: () => Promise<void>;
}

const AuthContext = React.createContext<AuthContextValue | null>(null);

async function exchangeSessionForJwt(sessionToken?: string): Promise<string | null> {
  try {
    const res = await fetch(`${API_BASE_URL}/api/jwt`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify(sessionToken ? { sessionToken } : {}),
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { token?: string };
    if (data.token) {
      setStoredToken(data.token);
      return data.token;
    }
    return null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = React.useState<User | null>(null);
  const [loading, setLoading] = React.useState(true);

  const fetchMe = React.useCallback(async (): Promise<User | null> => {
    try {
      const data = await apiFetch<{ ok: boolean; user: User }>("/api/users/me", {
        auth: true,
      });
      setUser(data.user);
      return data.user;
    } catch {
      return null;
    }
  }, []);

  React.useEffect(() => {
    let active = true;
    (async () => {
      try {
        // 1. Try existing stored JWT first (survives cross-domain reloads cleanly)
        const existingToken = getStoredToken();
        if (existingToken) {
          const me = await fetchMe();
          if (me) {
            if (active) setLoading(false);
            return;
          }
          setStoredToken(null);
        }

        // 2. Fallback: exchange active BetterAuth session cookie for a fresh JWT
        const newToken = await exchangeSessionForJwt();
        if (newToken) {
          await fetchMe();
        }
      } finally {
        if (active) setLoading(false);
      }
    })();

    return () => {
      active = false;
    };
  }, [fetchMe]);

  const loginWithCredentials = React.useCallback(
    async (email: string, password: string) => {
      try {
        const res = await fetch(`${API_BASE_URL}/api/auth/sign-in/email`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({ email: email.trim(), password }),
        });

        const data = (await res.json().catch(() => ({}))) as {
          token?: string;
          message?: string;
          error?: { message?: string };
        };

        if (!res.ok) {
          return {
            ok: false,
            error: data.message || data.error?.message || "Invalid email or password.",
          };
        }

        const token = await exchangeSessionForJwt(data.token);
        if (!token) {
          return { ok: false, error: "Could not initialize session token." };
        }

        const me = await fetchMe();
        if (!me) {
          return { ok: false, error: "Could not load your account profile." };
        }

        return { ok: true, user: me };
      } catch (err) {
        return {
          ok: false,
          error: (err as Error).message || "Unable to connect to the server.",
        };
      }
    },
    [fetchMe]
  );

  const registerAccount = React.useCallback(
    async (payload: {
      name: string;
      email: string;
      password: string;
      phone: string;
      district: string;
      role: "user" | "operator";
      farmName?: string;
    }) => {
      try {
        const safeRole = payload.role === "operator" ? "operator" : "user";
        const res = await fetch(`${API_BASE_URL}/api/auth/sign-up/email`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({
            name: payload.name.trim(),
            email: payload.email.trim().toLowerCase(),
            password: payload.password,
            phone: payload.phone.trim(),
            district: payload.district,
            role: safeRole,
            farmName: safeRole === "operator" ? payload.farmName?.trim() || "" : "",
          }),
        });

        const data = (await res.json().catch(() => ({}))) as {
          token?: string;
          message?: string;
          error?: { message?: string };
        };

        if (!res.ok) {
          return {
            ok: false,
            error: data.message || data.error?.message || "Registration failed.",
          };
        }

        const token = await exchangeSessionForJwt(data.token);
        if (!token) {
          return { ok: false, error: "Account created, please log in." };
        }

        const me = await fetchMe();
        return me
          ? { ok: true, user: me }
          : { ok: false, error: "Account created, please log in." };
      } catch (err) {
        return {
          ok: false,
          error: (err as Error).message || "Unable to connect to the server.",
        };
      }
    },
    [fetchMe]
  );

  const loginWithGoogle = React.useCallback(async (callbackPath = "/") => {
    const callbackURL = `${window.location.origin}${callbackPath}`;
    const res = await fetch(`${API_BASE_URL}/api/auth/sign-in/social`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ provider: "google", callbackURL }),
    });
    const data = (await res.json().catch(() => ({}))) as { url?: string; message?: string };
    if (data.url) {
      window.location.href = data.url;
    } else {
      throw new Error(data.message || "Google sign-in is unavailable.");
    }
  }, []);

  const updateProfile = React.useCallback(
    async (
      patch: Partial<Pick<User, "name" | "image" | "phone" | "district" | "address" | "farmName">>
    ) => {
      try {
        const data = await apiFetch<{ ok: boolean; user: User }>("/api/users/me", {
          method: "PATCH",
          auth: true,
          body: JSON.stringify(patch),
        });
        setUser(data.user);
        return { ok: true };
      } catch (err) {
        return { ok: false, error: (err as Error).message || "Failed to update profile." };
      }
    },
    []
  );

  const logout = React.useCallback(async () => {
    try {
      await fetch(`${API_BASE_URL}/api/auth/sign-out`, {
        method: "POST",
        credentials: "include",
      });
    } catch {
      // ignore network error on logout
    } finally {
      setStoredToken(null);
      setUser(null);
    }
  }, []);

  const value = React.useMemo(
    () => ({
      user,
      loading,
      loginWithCredentials,
      registerAccount,
      loginWithGoogle,
      refreshUser: fetchMe,
      updateProfile,
      logout,
    }),
    [
      user,
      loading,
      loginWithCredentials,
      registerAccount,
      loginWithGoogle,
      fetchMe,
      updateProfile,
      logout,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = React.useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}

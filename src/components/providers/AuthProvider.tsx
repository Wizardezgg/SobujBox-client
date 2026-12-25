"use client";

import * as React from "react";
import type { User, UserRole } from "@/lib/types";
import { MOCK_USERS } from "@/lib/mock-data";

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  loginAsDemo: (role: UserRole, verified?: boolean) => void;
  loginWithCredentials: (email: string, password: string) => Promise<{ ok: boolean; error?: string; user?: User }>;
  registerDemo: (payload: {
    name: string;
    email: string;
    password: string;
    phone: string;
    district: string;
    role: "user" | "operator";
    farmName?: string;
  }) => Promise<{ ok: boolean; error?: string; user?: User }>;
  updateProfile: (patch: Partial<Pick<User, "name" | "image" | "phone" | "district" | "address" | "farmName">>) => void;
  logout: () => void;
}

const AuthContext = React.createContext<AuthContextValue | null>(null);
const STORAGE_KEY = "sobujbox_demo_user";

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = React.useState<User | null>(null);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        setUser(JSON.parse(saved) as User);
      }
    } catch {
      // ignore corrupted local storage
    } finally {
      setLoading(false);
    }
  }, []);

  const persistUser = React.useCallback((nextUser: User | null) => {
    setUser(nextUser);
    try {
      if (nextUser) {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextUser));
      } else {
        window.localStorage.removeItem(STORAGE_KEY);
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  const loginAsDemo = React.useCallback(
    (role: UserRole, verified = true) => {
      let target: User | undefined;
      if (role === "operator" && !verified) {
        target = MOCK_USERS.find((u) => u.role === "operator" && !u.isVerified);
      } else {
        target = MOCK_USERS.find((u) => u.role === role && (role !== "operator" || u.isVerified));
      }
      if (target) persistUser(target);
    },
    [persistUser]
  );

  const loginWithCredentials = React.useCallback(
    async (email: string, _password: string) => {
      const found = MOCK_USERS.find((u) => u.email.toLowerCase() === email.trim().toLowerCase());
      if (!found) {
        return {
          ok: false,
          error:
            "Account not found in preview mode. Try buyer@sobujbox.com, barind@sobujbox.com, or admin@sobujbox.com.",
        };
      }
      persistUser(found);
      return { ok: true, user: found };
    },
    [persistUser]
  );

  const registerDemo = React.useCallback(
    async (payload: {
      name: string;
      email: string;
      password: string;
      phone: string;
      district: string;
      role: "user" | "operator";
      farmName?: string;
    }) => {
      const exists = MOCK_USERS.some((u) => u.email.toLowerCase() === payload.email.trim().toLowerCase());
      if (exists) {
        return { ok: false, error: "An account with this email already exists." };
      }
      const safeRole: "user" | "operator" = payload.role === "operator" ? "operator" : "user";
      const created: User = {
        _id: `usr-${Date.now()}`,
        name: payload.name.trim(),
        email: payload.email.trim().toLowerCase(),
        role: safeRole,
        phone: payload.phone.trim(),
        district: payload.district,
        address: "",
        farmName: safeRole === "operator" ? payload.farmName?.trim() : undefined,
        isVerified: safeRole === "user",
        createdAt: new Date().toISOString(),
      };
      persistUser(created);
      return { ok: true, user: created };
    },
    [persistUser]
  );

  const updateProfile = React.useCallback(
    (patch: Partial<Pick<User, "name" | "image" | "phone" | "district" | "address" | "farmName">>) => {
      setUser((prev) => {
        if (!prev) return prev;
        const next: User = { ...prev, ...patch };
        try {
          window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
        } catch {
          // ignore
        }
        return next;
      });
    },
    []
  );

  const logout = React.useCallback(() => {
    persistUser(null);
  }, [persistUser]);

  const value = React.useMemo(
    () => ({
      user,
      loading,
      loginAsDemo,
      loginWithCredentials,
      registerDemo,
      updateProfile,
      logout,
    }),
    [user, loading, loginAsDemo, loginWithCredentials, registerDemo, updateProfile, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = React.useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}

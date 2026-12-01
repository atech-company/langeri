"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { ADMIN_TOKEN_KEY, admin, writeToken } from "@/lib/api";
import type { AdminUser } from "@/lib/types";

interface AdminAuthValue {
  user: AdminUser | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<AdminUser>;
  logout: () => Promise<void>;
  refresh: () => Promise<void>;
  can: (permission: string) => boolean;
  hasRole: (...roles: string[]) => boolean;
}

const AdminAuthContext = createContext<AdminAuthValue | null>(null);

export function AdminAuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AdminUser | null>(null);
  const [loading, setLoading] = useState(true);
  const queryClient = useQueryClient();

  const refresh = useCallback(async () => {
    if (typeof window === "undefined" || !window.localStorage.getItem(ADMIN_TOKEN_KEY)) {
      setUser(null);
      setLoading(false);
      return;
    }

    try {
      const result = await admin.get<AdminUser>("/admin/auth/me");
      setUser(result.data);
    } catch {
      writeToken(null, "admin");
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const login = useCallback(
    async (email: string, password: string) => {
      const result = await admin.post<{ token: string; user: AdminUser }>("/admin/auth/login", { email, password });
      writeToken(result.data.token, "admin");
      setUser(result.data.user);
      await queryClient.invalidateQueries();
      return result.data.user;
    },
    [queryClient],
  );

  const logout = useCallback(async () => {
    try {
      await admin.post("/admin/auth/logout");
    } catch {
      /* token may already be invalid */
    }
    writeToken(null, "admin");
    setUser(null);
    queryClient.clear();
  }, [queryClient]);

  const can = useCallback(
    (permission: string) => {
      if (!user) return false;
      if (user.role === "super_admin") return true;
      return (user.permissions ?? []).includes("*") || (user.permissions ?? []).includes(permission);
    },
    [user],
  );

  const hasRole = useCallback(
    (...roles: string[]) => Boolean(user && roles.includes(user.role)),
    [user],
  );

  const value = useMemo<AdminAuthValue>(
    () => ({ user, loading, login, logout, refresh, can, hasRole }),
    [user, loading, login, logout, refresh, can, hasRole],
  );

  return <AdminAuthContext.Provider value={value}>{children}</AdminAuthContext.Provider>;
}

export function useAdminAuth() {
  const context = useContext(AdminAuthContext);
  if (!context) throw new Error("useAdminAuth must be used inside AdminAuthProvider");
  return context;
}

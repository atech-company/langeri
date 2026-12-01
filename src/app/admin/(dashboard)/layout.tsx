"use client";

import type { ReactNode } from "react";
import { AdminAuthProvider } from "@/components/admin/admin-auth";
import { AdminShell } from "@/components/admin/admin-shell";

export default function AdminDashboardLayout({ children }: { children: ReactNode }) {
  return (
    <AdminAuthProvider>
      <AdminShell>{children}</AdminShell>
    </AdminAuthProvider>
  );
}

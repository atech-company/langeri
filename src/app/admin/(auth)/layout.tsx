"use client";

import type { ReactNode } from "react";
import { AdminAuthProvider } from "@/components/admin/admin-auth";

export default function AdminAuthLayout({ children }: { children: ReactNode }) {
  return <AdminAuthProvider>{children}</AdminAuthProvider>;
}

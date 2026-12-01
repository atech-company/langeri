import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: {
    default: "Studio — Lingerie Queen",
    template: "%s — Lingerie Queen Studio",
  },
  description: "Lingerie Queen commerce studio.",
  robots: { index: false, follow: false, nocache: true },
};

export default function AdminLayout({ children }: { children: ReactNode }) {
  // The studio is an internal English tool, so it stays LTR even though the
  // storefront document defaults to Arabic RTL.
  return (
    <div dir="ltr" lang="en">
      {children}
    </div>
  );
}

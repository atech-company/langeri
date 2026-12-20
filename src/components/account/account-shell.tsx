"use client";

import { useEffect, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Heart, LogOut, MapPin, Package, Settings, UserRound } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/components/providers";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/misc";
import { cn, initials } from "@/lib/utils";

const links = [
  { href: "/account", label: "Overview", icon: UserRound },
  { href: "/account/orders", label: "Orders", icon: Package },
  { href: "/account/addresses", label: "Addresses", icon: MapPin },
  { href: "/account/wishlist", label: "Wishlist", icon: Heart },
  { href: "/account/settings", label: "Details & password", icon: Settings },
];

export function AccountShell({ children }: { children: ReactNode }) {
  const { user, loading, isAuthenticated, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!loading && !isAuthenticated) {
      router.replace(`/login?redirect=${encodeURIComponent(pathname)}`);
    }
  }, [loading, isAuthenticated, router, pathname]);

  if (loading || !user) {
    return (
      <div className="container-luxe py-14">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="mt-4 h-10 w-64" />
        <div className="mt-8 grid gap-8 lg:grid-cols-[220px_1fr]">
          <Skeleton className="h-56" />
          <Skeleton className="h-72" />
        </div>
      </div>
    );
  }

  async function handleLogout() {
    await logout();
    toast.success("Signed out.");
    router.push("/");
  }

  return (
    <div className="container-luxe py-10 md:py-14">
      <div className="flex flex-wrap items-end justify-between gap-5 border-b border-line bg-ink px-6 py-7 text-cream md:px-8">
        <div className="flex items-center gap-4">
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-gold font-serif text-lg text-white ring-1 ring-white/30">
            {initials(user.name)}
          </span>
          <div>
            <p className="eyebrow">Your account</p>
            <h1 className="mt-1 font-serif text-3xl leading-none text-cream">Hello, {user.name.split(" ")[0]}.</h1>
            <p className="mt-1 text-[12px] text-cream/60">{user.email}</p>
          </div>
        </div>
        <Button variant="outline" size="sm" className="border-white/40 text-white hover:border-white hover:bg-white hover:text-ink" onClick={() => void handleLogout()}>
          <LogOut className="h-3.5 w-3.5" /> Sign out
        </Button>
      </div>

      <div className="mt-8 grid gap-10 lg:grid-cols-[220px_1fr] lg:gap-14">
        <aside>
          <nav className="no-scrollbar flex gap-1 overflow-x-auto border-b border-line pb-2 lg:flex-col lg:border-b-0 lg:pb-0">
            {links.map((link) => {
              const active = link.href === "/account" ? pathname === "/account" : pathname.startsWith(link.href);
              const Icon = link.icon;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    "flex shrink-0 items-center gap-2.5 px-3 py-2.5 text-[11px] uppercase tracking-[0.14em] transition-colors",
                    active ? "bg-ink text-cream" : "text-stone hover:bg-sand/60 hover:text-ink",
                  )}
                >
                  <Icon className="h-3.5 w-3.5" strokeWidth={1.6} />
                  {link.label}
                </Link>
              );
            })}
          </nav>
        </aside>

        <div className="min-w-0">{children}</div>
      </div>
    </div>
  );
}

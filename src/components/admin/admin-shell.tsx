"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Boxes,
  ChevronDown,
  ExternalLink,
  FileText,
  FolderTree,
  Image as ImageIcon,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  Package,
  Settings,
  ShoppingBag,
  Sparkles,
  Star,
  Store,
  Sun,
  Tag,
  Ticket,
  Users,
  X,
  type LucideIcon,
} from "lucide-react";
import { toast } from "sonner";
import { useAdminAuth } from "./admin-auth";
import {
  Dropdown,
  DropdownContent,
  DropdownItem,
  DropdownLabel,
  DropdownSeparator,
  DropdownTrigger,
} from "@/components/ui/dropdown";
import { Skeleton } from "@/components/ui/misc";
import { cn, initials } from "@/lib/utils";

interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
  roles: string[];
}

interface NavSection {
  label: string;
  items: NavItem[];
}

const SUPER = ["super_admin"];
const CATALOGUE = ["super_admin", "product_manager"];
const SALES = ["super_admin", "order_manager"];
const CONTENT = ["super_admin", "content_manager"];
const REVIEWS = ["super_admin", "product_manager", "content_manager"];
const EVERYONE = ["super_admin", "product_manager", "order_manager", "content_manager"];

const sections: NavSection[] = [
  {
    label: "Overview",
    items: [{ href: "/admin", label: "Dashboard", icon: LayoutDashboard, roles: EVERYONE }],
  },
  {
    label: "Catalogue",
    items: [
      { href: "/admin/products", label: "Products", icon: Package, roles: CATALOGUE },
      { href: "/admin/categories", label: "Categories", icon: FolderTree, roles: CATALOGUE },
      { href: "/admin/collections", label: "Collections", icon: Sparkles, roles: CATALOGUE },
      { href: "/admin/brands", label: "Brands", icon: Tag, roles: CATALOGUE },
      { href: "/admin/inventory", label: "Inventory", icon: Boxes, roles: CATALOGUE },
      { href: "/admin/coupons", label: "Coupons", icon: Ticket, roles: CATALOGUE },
    ],
  },
  {
    label: "Sales",
    items: [
      { href: "/admin/orders", label: "Orders", icon: ShoppingBag, roles: SALES },
      { href: "/admin/customers", label: "Customers", icon: Users, roles: SALES },
    ],
  },
  {
    label: "Content",
    items: [
      { href: "/admin/banners", label: "Banners", icon: ImageIcon, roles: CONTENT },
      { href: "/admin/pages", label: "Pages", icon: FileText, roles: CONTENT },
      { href: "/admin/reviews", label: "Reviews", icon: Star, roles: REVIEWS },
    ],
  },
  {
    label: "System",
    items: [
      { href: "/admin/settings", label: "Settings", icon: Settings, roles: CONTENT },
      { href: "/admin/users", label: "Admin users", icon: Users, roles: SUPER },
    ],
  },
];

const THEME_KEY = "muse:admin-theme";

export function AdminShell({ children }: { children: ReactNode }) {
  const { user, loading, logout } = useAdminAuth();
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [theme, setTheme] = useState<"light" | "dark">("light");

  useEffect(() => {
    if (!loading && !user) router.replace("/admin/login");
  }, [loading, user, router]);

  useEffect(() => {
    const stored = window.localStorage.getItem(THEME_KEY);
    if (stored === "dark") {
      setTheme("dark");
      document.documentElement.classList.add("dark");
    }
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  const visibleSections = useMemo(
    () =>
      sections
        .map((section) => ({
          ...section,
          items: section.items.filter((item) => (user ? item.roles.includes(user.role) : false)),
        }))
        .filter((section) => section.items.length > 0),
    [user],
  );

  const current = useMemo(() => {
    const flat = sections.flatMap((section) => section.items.map((item) => ({ ...item, section: section.label })));
    const matches = flat.filter((item) =>
      item.href === "/admin" ? pathname === "/admin" : pathname.startsWith(item.href),
    );
    return matches.sort((a, b) => b.href.length - a.href.length)[0];
  }, [pathname]);

  function toggleTheme() {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    document.documentElement.classList.toggle("dark", next === "dark");
    window.localStorage.setItem(THEME_KEY, next);
  }

  async function handleLogout() {
    await logout();
    toast.success("Signed out of the studio.");
    router.replace("/admin/login");
  }

  if (loading || !user) {
    return (
      <div className="min-h-screen bg-admin-bg p-8">
        <div className="mx-auto max-w-6xl space-y-4">
          <Skeleton className="h-10 w-52" />
          <div className="grid gap-4 sm:grid-cols-3">
            <Skeleton className="h-28" />
            <Skeleton className="h-28" />
            <Skeleton className="h-28" />
          </div>
          <Skeleton className="h-80 w-full" />
        </div>
      </div>
    );
  }

  const sidebar = (
    <div className="flex h-full flex-col bg-admin-panel">
      <div className="flex h-16 items-center justify-between border-b border-admin-line px-5">
        <Link href="/admin" className="flex items-center gap-2">
          <span className="font-serif text-xl tracking-[0.3em] text-admin-text">MUSE</span>
          <span className="rounded-full bg-admin-soft px-2 py-0.5 text-[9px] uppercase tracking-[0.14em] text-admin-muted">
            Studio
          </span>
        </Link>
        <button type="button" className="lg:hidden text-admin-muted hover:text-admin-text" onClick={() => setMobileOpen(false)}>
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav className="admin-scroll flex-1 overflow-y-auto px-3 py-4">
        {visibleSections.map((section) => (
          <div key={section.label} className="mb-5">
            <p className="px-3 pb-1.5 text-[10px] uppercase tracking-[0.18em] text-admin-muted/70">{section.label}</p>
            <ul className="space-y-0.5">
              {section.items.map((item) => {
                const active = item.href === "/admin" ? pathname === "/admin" : pathname.startsWith(item.href);
                const Icon = item.icon;
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className={cn(
                        "flex items-center gap-2.5 rounded-md px-3 py-2 text-[13px] transition-colors",
                        active
                          ? "bg-admin-accent/15 font-medium text-admin-accent"
                          : "text-admin-muted hover:bg-admin-soft hover:text-admin-text",
                      )}
                    >
                      <Icon className="h-4 w-4" strokeWidth={1.7} />
                      {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      <div className="border-t border-admin-line p-3">
        <div className="flex items-center gap-3 rounded-md px-2 py-2">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-admin-accent/15 text-xs font-medium text-admin-accent">
            {initials(user.name)}
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[13px] font-medium text-admin-text">{user.name}</p>
            <p className="truncate text-[11px] text-admin-muted">{user.role_name}</p>
          </div>
          <button
            type="button"
            onClick={() => void handleLogout()}
            className="text-admin-muted transition-colors hover:text-danger"
            aria-label="Sign out"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-admin-bg text-admin-text">
      <aside className="no-print fixed inset-y-0 left-0 z-40 hidden w-64 border-r border-admin-line lg:block">{sidebar}</aside>

      {mobileOpen ? (
        <div className="no-print fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            aria-label="Close navigation"
            className="absolute inset-0 bg-ink/50"
            onClick={() => setMobileOpen(false)}
          />
          <div className="absolute inset-y-0 left-0 w-72">{sidebar}</div>
        </div>
      ) : null}

      <div className="lg:pl-64 print:pl-0">
        <header className="no-print sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-admin-line bg-admin-panel/95 px-4 backdrop-blur sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              className="text-admin-muted hover:text-admin-text lg:hidden"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="text-[12px] text-admin-muted">
              {current ? (
                <span className="flex items-center gap-2">
                  <span className="hidden sm:inline uppercase tracking-[0.14em]">{current.section}</span>
                  <span className="hidden text-admin-line sm:inline">/</span>
                  <span className="text-admin-text">{current.label}</span>
                </span>
              ) : (
                <span>Studio</span>
              )}
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <Link
              href="/"
              target="_blank"
              className="hidden items-center gap-1.5 rounded-md px-2.5 py-2 text-[12px] text-admin-muted transition-colors hover:bg-admin-soft hover:text-admin-text sm:flex"
            >
              <Store className="h-4 w-4" /> Storefront
              <ExternalLink className="h-3 w-3" />
            </Link>
            <button
              type="button"
              onClick={toggleTheme}
              className="rounded-md p-2 text-admin-muted transition-colors hover:bg-admin-soft hover:text-admin-text"
              aria-label="Toggle theme"
            >
              {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            <div className="relative">
              <Dropdown>
                <DropdownTrigger asChild>
                  <button
                    type="button"
                    className="flex items-center gap-2 rounded-md px-2 py-1.5 transition-colors hover:bg-admin-soft"
                  >
                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-admin-accent/15 text-[11px] font-medium text-admin-accent">
                      {initials(user.name)}
                    </span>
                    <span className="hidden text-left sm:block">
                      <span className="block max-w-[140px] truncate text-[12px] font-medium text-admin-text">{user.name}</span>
                      <span className="block text-[10px] text-admin-muted">{user.role_name}</span>
                    </span>
                    <ChevronDown className="hidden h-3.5 w-3.5 text-admin-muted sm:block" />
                  </button>
                </DropdownTrigger>
                <DropdownContent align="end" className="w-56 border-admin-line bg-admin-panel">
                  <DropdownLabel className="text-admin-muted">
                    <span className="block text-[12px] font-medium normal-case tracking-normal text-admin-text">{user.name}</span>
                    <span className="block text-[11px] normal-case tracking-normal">{user.email}</span>
                  </DropdownLabel>
                  <DropdownSeparator className="bg-admin-line" />
                  <DropdownItem
                    className="text-admin-text data-[highlighted]:bg-admin-soft data-[highlighted]:text-admin-text"
                    onSelect={() => window.open("/", "_blank", "noopener")}
                  >
                    <ExternalLink className="h-3.5 w-3.5" /> View storefront
                  </DropdownItem>
                  <DropdownItem
                    className="text-admin-text data-[highlighted]:bg-admin-soft data-[highlighted]:text-admin-text"
                    onSelect={() => void handleLogout()}
                  >
                    <LogOut className="h-3.5 w-3.5" /> Sign out
                  </DropdownItem>
                </DropdownContent>
              </Dropdown>
            </div>
          </div>
        </header>

        <main className="mx-auto max-w-[1440px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">{children}</main>
      </div>
    </div>
  );
}

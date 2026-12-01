"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ChevronRight, Heart, Menu, Search, ShoppingBag, User, X } from "lucide-react";
import { useAuth, useCart, useSettings } from "@/components/providers";
import { useNavigation } from "@/lib/hooks";
import { brandName, navLabel } from "@/lib/i18n";
import { useLocale } from "@/lib/i18n/locale-provider";
import { cn, mediaUrl } from "@/lib/utils";
import { LanguageToggle } from "./language-toggle";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import {
  Dropdown,
  DropdownContent,
  DropdownItem,
  DropdownLabel,
  DropdownSeparator,
  DropdownTrigger,
} from "@/components/ui/dropdown";

const iconPill =
  "group relative grid h-9 w-9 place-items-center rounded-full text-ink transition-all duration-300 hover:-translate-y-0.5 hover:bg-blush/45 hover:text-rose active:translate-y-0 active:scale-95";

const drawerLink =
  "group flex items-center justify-between rounded-2xl px-3 py-2.5 text-sm text-charcoal transition-colors hover:bg-blush/30 hover:text-ink";

export function SiteHeader() {
  const settings = useSettings();
  const logoUrl = mediaUrl(settings.logo);
  const { locale, isRtl, t, pick } = useLocale();
  const { user, isAuthenticated, logout } = useAuth();
  const { count } = useCart();
  const { data: navigation } = useNavigation();
  const pathname = usePathname();
  const router = useRouter();

  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [term, setTerm] = useState("");

  const links = navigation?.header ?? [];
  const storeName = brandName(locale, settings);
  const tagline = pick(settings.tagline_ar, settings.tagline);
  const contactLine = [settings.phone, settings.email].filter(Boolean).join(" · ");

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
    setSearchOpen(false);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  function submitSearch(event: FormEvent) {
    event.preventDefault();
    const query = term.trim();
    setSearchOpen(false);
    router.push(query ? `/shop?search=${encodeURIComponent(query)}` : "/shop");
  }

  function isActive(url: string) {
    const path = url.split("?")[0];
    return path === "/" ? pathname === "/" : pathname === path || pathname.startsWith(`${path}/`);
  }

  return (
    <header className="sticky top-0 z-40">
      <div
        className={cn(
          "h-20 transition-all duration-500 md:h-[108px]",
          scrolled ? "bg-cream/75 py-2 backdrop-blur-xl" : "bg-cream py-0",
        )}
      >
        <div className="container-luxe h-full">
          <div
            className={cn(
              "grid h-full grid-cols-[1fr_auto_1fr] items-center gap-2 border px-2 transition-all duration-500 sm:px-3",
              scrolled
                ? "rounded-full border-blush/80 bg-cream/95 shadow-[0_18px_45px_-30px_rgba(230,58,142,0.75)]"
                : "rounded-full border-transparent bg-transparent",
            )}
          >
            {/* Left: mobile toggle + desktop nav */}
            <div className="flex min-w-0 items-center gap-1">
              <button
                type="button"
                onClick={() => setMenuOpen(true)}
                className={cn(iconPill, "-ms-1 lg:hidden")}
                aria-label={t("header.openMenu")}
              >
                <Menu className="h-[18px] w-[18px] transition-transform duration-300 group-hover:rotate-90" />
              </button>

              <nav className="hidden items-center gap-0.5 lg:flex">
                {links.slice(0, 6).map((item) => {
                  const active = isActive(item.url);
                  return (
                    <Link
                      key={item.id}
                      href={item.url}
                      className={cn(
                        "group flex items-center gap-1.5 rounded-full px-3 py-2 text-[10.5px] uppercase tracking-[0.18em] transition-all duration-300",
                        active
                          ? "bg-blush/45 text-ink"
                          : "text-charcoal/80 hover:bg-blush/25 hover:text-ink",
                      )}
                    >
                      <Heart
                        aria-hidden
                        fill="currentColor"
                        className={cn(
                          "h-2.5 w-2.5 shrink-0 text-rose transition-all duration-300",
                          active
                            ? "scale-100 opacity-100"
                            : "scale-0 opacity-0 group-hover:scale-100 group-hover:opacity-100",
                        )}
                      />
                      {navLabel(locale, item.label)}
                    </Link>
                  );
                })}
              </nav>
            </div>

            {/* Center: wordmark */}
            <Link
              href="/"
              className="group flex flex-col items-center px-2 leading-none"
              aria-label={t("header.home", { brand: storeName })}
            >
              {logoUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={logoUrl}
                  alt={storeName}
                  className="h-16 w-auto object-contain mix-blend-multiply transition-transform duration-500 group-hover:scale-105 md:h-[88px]"
                />
              ) : (
                <>
                  <span
                    className={cn(
                      "font-serif text-ink transition-colors duration-300 group-hover:text-rose",
                      isRtl
                        ? "text-[36px] leading-none md:text-[64px]"
                        : "text-[26px] leading-none tracking-[0.08em] md:text-[46px] md:tracking-[0.12em]",
                    )}
                  >
                    {storeName}
                  </span>
                  <span className="mt-1.5 hidden items-center gap-1.5 text-[9px] uppercase tracking-[0.4em] text-stone transition-colors duration-300 group-hover:text-rose/80 sm:flex">
                    <span className="h-px w-3 bg-blush" aria-hidden />
                    {tagline}
                    <span className="h-px w-3 bg-blush" aria-hidden />
                  </span>
                </>
              )}
            </Link>

            {/* Right: utilities */}
            <div className="flex items-center justify-end gap-0.5 sm:gap-1">
              <LanguageToggle className="me-0.5 shrink-0" />

              <button
                type="button"
                onClick={() => setSearchOpen(true)}
                className={iconPill}
                aria-label={t("header.search")}
              >
                <Search className="h-[17px] w-[17px] transition-transform duration-300 group-hover:rotate-12" />
              </button>

              <Link
                href={isAuthenticated ? "/account/wishlist" : "/login?redirect=/account/wishlist"}
                className={cn(iconPill, "hidden sm:grid")}
                aria-label={t("header.wishlist")}
              >
                <Heart className="h-[17px] w-[17px] transition-all duration-300 group-hover:scale-110 group-hover:fill-blush/70" />
              </Link>

              <Dropdown>
                <DropdownTrigger asChild>
                  <button
                    type="button"
                    className={cn(iconPill, "hidden sm:grid")}
                    aria-label={t("header.account")}
                  >
                    <User className="h-[17px] w-[17px] transition-transform duration-300 group-hover:-translate-y-0.5" />
                  </button>
                </DropdownTrigger>
                <DropdownContent
                  align="end"
                  className="rounded-2xl border-blush/70 p-2 shadow-[0_26px_60px_-40px_rgba(20,17,15,0.55)]"
                >
                  {isAuthenticated ? (
                    <>
                      <DropdownLabel>{user?.name}</DropdownLabel>
                      <DropdownItem asChild>
                        <Link href="/account">{t("header.myAccount")}</Link>
                      </DropdownItem>
                      <DropdownItem asChild>
                        <Link href="/account/orders">{t("header.orders")}</Link>
                      </DropdownItem>
                      <DropdownItem asChild>
                        <Link href="/account/wishlist">{t("header.wishlist")}</Link>
                      </DropdownItem>
                      <DropdownItem asChild>
                        <Link href="/account/addresses">{t("header.addresses")}</Link>
                      </DropdownItem>
                      <DropdownSeparator />
                      <DropdownItem onSelect={() => void logout().then(() => router.push("/"))}>
                        {t("header.signOut")}
                      </DropdownItem>
                    </>
                  ) : (
                    <>
                      <DropdownItem asChild>
                        <Link href="/login">{t("header.signIn")}</Link>
                      </DropdownItem>
                      <DropdownItem asChild>
                        <Link href="/register">{t("header.createAccount")}</Link>
                      </DropdownItem>
                      <DropdownSeparator />
                      <DropdownItem asChild>
                        <Link href="/track">{t("header.trackOrder")}</Link>
                      </DropdownItem>
                    </>
                  )}
                </DropdownContent>
              </Dropdown>

              <Link href="/cart" className={iconPill} aria-label={t("header.bag")}>
                <ShoppingBag className="h-[17px] w-[17px] transition-transform duration-300 group-hover:-rotate-6" />
                {count > 0 ? (
                  <span
                    key={count}
                    className="absolute -end-0.5 -top-0.5 flex h-4 min-w-4 animate-pop items-center justify-center rounded-full bg-rose px-1 text-[9px] font-semibold text-cream ring-2 ring-cream"
                  >
                    {count}
                  </span>
                ) : null}
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile drawer */}
      <div
        className={cn(
          "fixed inset-0 z-50 max-w-[100dvw] overflow-hidden lg:hidden",
          menuOpen ? "pointer-events-auto" : "pointer-events-none",
        )}
        aria-hidden={!menuOpen}
      >
        <div
          className={cn(
            "absolute inset-0 bg-ink/30 backdrop-blur-[2px] transition-opacity duration-300",
            menuOpen ? "opacity-100" : "opacity-0",
          )}
          onClick={() => setMenuOpen(false)}
        />
        <div
          className={cn(
            "absolute top-0 flex h-dvh w-[min(86dvw,24rem)] max-w-[calc(100dvw-1rem)] flex-col overflow-hidden border-blush/70 bg-gradient-to-b from-cream via-cream to-[#fdeaf4] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]",
            isRtl
              ? "right-0 rounded-l-[2rem] border-l shadow-[-30px_0_80px_-50px_rgba(20,17,15,0.6)]"
              : "left-0 rounded-r-[2rem] border-r shadow-[30px_0_80px_-50px_rgba(20,17,15,0.6)]",
            menuOpen ? "translate-x-0" : isRtl ? "translate-x-full" : "-translate-x-full",
          )}
        >
          <div className="flex min-w-0 items-center justify-between gap-2 border-b border-blush/50 px-4 py-4 sm:px-5">
            <span className="flex min-w-0 items-center gap-2 truncate font-serif text-xl text-ink sm:text-3xl">
              {storeName}
              <Heart className="h-3 w-3 text-rose" fill="currentColor" aria-hidden />
            </span>
            <div className="flex shrink-0 items-center gap-1.5">
              <LanguageToggle />
              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                aria-label={t("header.closeMenu")}
                className="grid h-9 w-9 place-items-center rounded-full bg-blush/40 text-ink transition-colors hover:bg-blush/70"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          <nav className="flex-1 overflow-y-auto px-4 py-5">
            <p className="eyebrow mb-2 px-3 text-rose/80">{t("nav.shop")}</p>
            <ul className="space-y-0.5">
              {links.map((item) => (
                <li key={item.id}>
                  <Link
                    href={item.url}
                    className="group flex items-center justify-between rounded-2xl px-3 py-2.5 font-serif text-[21px] text-ink transition-colors hover:bg-blush/30"
                  >
                    {navLabel(locale, item.label)}
                    <Heart
                      aria-hidden
                      fill="currentColor"
                      className="h-3 w-3 text-rose opacity-0 transition-all duration-300 group-hover:opacity-100"
                    />
                  </Link>
                </li>
              ))}
            </ul>

            <p className="eyebrow mb-2 mt-7 px-3 text-rose/80">{t("header.accountSection")}</p>
            <ul className="space-y-0.5">
              {isAuthenticated ? (
                <>
                  <li>
                    <Link href="/account" className={drawerLink}>
                      {t("header.myAccount")}
                      <ChevronRight className="h-3.5 w-3.5 text-rose/70 rtl:rotate-180" aria-hidden />
                    </Link>
                  </li>
                  <li>
                    <Link href="/account/orders" className={drawerLink}>
                      {t("header.orders")}
                      <ChevronRight className="h-3.5 w-3.5 text-rose/70 rtl:rotate-180" aria-hidden />
                    </Link>
                  </li>
                  <li>
                    <Link href="/account/wishlist" className={drawerLink}>
                      {t("header.wishlist")}
                      <ChevronRight className="h-3.5 w-3.5 text-rose/70 rtl:rotate-180" aria-hidden />
                    </Link>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() => void logout().then(() => setMenuOpen(false))}
                      className={cn(drawerLink, "w-full text-start")}
                    >
                      {t("header.signOut")}
                      <ChevronRight className="h-3.5 w-3.5 text-rose/70 rtl:rotate-180" aria-hidden />
                    </button>
                  </li>
                </>
              ) : (
                <>
                  <li>
                    <Link href="/login" className={drawerLink}>
                      {t("header.signIn")}
                      <ChevronRight className="h-3.5 w-3.5 text-rose/70 rtl:rotate-180" aria-hidden />
                    </Link>
                  </li>
                  <li>
                    <Link href="/register" className={drawerLink}>
                      {t("header.createAccount")}
                      <ChevronRight className="h-3.5 w-3.5 text-rose/70 rtl:rotate-180" aria-hidden />
                    </Link>
                  </li>
                  <li>
                    <Link href="/track" className={drawerLink}>
                      {t("header.trackOrder")}
                      <ChevronRight className="h-3.5 w-3.5 text-rose/70 rtl:rotate-180" aria-hidden />
                    </Link>
                  </li>
                </>
              )}
            </ul>
          </nav>

          <div className="border-t border-blush/50 px-5 py-4 text-[11px] leading-relaxed text-stone">
            <p className="flex items-center gap-1.5">
              <Heart className="h-2.5 w-2.5 text-rose" fill="currentColor" aria-hidden />
              {contactLine}
            </p>
          </div>
        </div>
      </div>

      {/* Search */}
      <Dialog open={searchOpen} onOpenChange={setSearchOpen}>
        <DialogContent className="max-w-xl rounded-[2rem] border border-blush/70 bg-gradient-to-b from-cream to-[#fdeef7] shadow-[0_40px_90px_-60px_rgba(230,58,142,0.6)]">
          <DialogTitle className="mb-1 flex items-center gap-2 font-serif text-2xl">
            {t("header.searchTitle", { brand: storeName })}
            <Heart className="h-3.5 w-3.5 text-rose" fill="currentColor" aria-hidden />
          </DialogTitle>
          <p className="mb-5 text-sm text-stone">{t("header.searchSubtitle")}</p>
          <form
            onSubmit={submitSearch}
            className="flex items-center gap-2 rounded-full border border-blush/80 bg-white/80 px-4 py-1.5 transition-colors focus-within:border-rose/70"
          >
            <Search className="h-4 w-4 shrink-0 text-rose/80" aria-hidden />
            <input
              autoFocus
              value={term}
              onChange={(event) => setTerm(event.target.value)}
              placeholder={t("header.searchPlaceholder")}
              className="h-9 min-w-0 flex-1 bg-transparent text-[15px] outline-none placeholder:text-stone/50"
            />
            <button
              type="submit"
              className="shrink-0 rounded-full bg-ink px-4 py-1.5 text-[10px] uppercase tracking-[0.18em] text-cream transition-colors hover:bg-charcoal"
            >
              {t("header.go")}
            </button>
          </form>
          <div className="mt-5 flex flex-wrap gap-2">
            {["Lace", "Silk", "Sleepwear", "Bodysuit", "New in"].map((suggestion) => (
              <button
                key={suggestion}
                type="button"
                onClick={() => {
                  setSearchOpen(false);
                  router.push(`/shop?search=${encodeURIComponent(suggestion)}`);
                }}
                className="rounded-full border border-blush/70 bg-white/70 px-3.5 py-1.5 text-[10px] uppercase tracking-[0.14em] text-charcoal transition-all duration-300 hover:-translate-y-0.5 hover:border-rose/60 hover:bg-blush/40 hover:text-ink"
              >
                {suggestion}
              </button>
            ))}
          </div>
        </DialogContent>
      </Dialog>
    </header>
  );
}

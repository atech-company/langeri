"use client";

import { useEffect, useState, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Menu, Search, ShoppingBag, X } from "lucide-react";
import { useAuth, useCart, useSettings } from "@/components/providers";
import { useNavigation } from "@/lib/hooks";
import { brandName, navLabel } from "@/lib/i18n";
import { useLocale } from "@/lib/i18n/locale-provider";
import { cn, mediaUrl } from "@/lib/utils";
import { LanguageToggle } from "./language-toggle";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";

export function SiteHeader() {
  const settings = useSettings();
  const { locale, isRtl, t } = useLocale();
  const { isAuthenticated } = useAuth();
  const { count } = useCart();
  const { data: navigation } = useNavigation();
  const pathname = usePathname();
  const router = useRouter();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [term, setTerm] = useState("");

  const home = pathname === "/";
  const transparent = home && !scrolled;
  const links = navigation?.header ?? [];
  const logo = mediaUrl(settings.logo);
  const storeName = brandName(locale, settings);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 48);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
    setSearchOpen(false);
  }, [pathname]);

  useEffect(() => {
    document.documentElement.style.overflow = menuOpen ? "hidden" : "";
    return () => { document.documentElement.style.overflow = ""; };
  }, [menuOpen]);

  function submitSearch(event: FormEvent) {
    event.preventDefault();
    const query = term.trim();
    setSearchOpen(false);
    router.push(query ? `/shop?search=${encodeURIComponent(query)}` : "/shop");
  }

  const textTone = transparent ? "text-white" : "text-ink";
  const controlTone = transparent
    ? "border-white/45 bg-black/10 text-white hover:bg-white hover:text-ink"
    : "border-ink/20 bg-white/60 text-ink hover:bg-ink hover:text-white";

  return (
    <header className={cn(
      "z-40 w-full transition-all duration-500",
      home ? "fixed inset-x-0 top-0" : "sticky top-0",
      transparent ? "bg-transparent" : "border-b border-line/80 bg-cream/95 shadow-sm backdrop-blur-xl",
    )}>
      <div className="container-luxe">
        <div className="hidden min-h-[92px] grid-cols-[1fr_auto_1fr] items-center gap-6 lg:grid">
          <div className={cn("flex items-center gap-2 text-[11px]", textTone)}>
            <Link href={isAuthenticated ? "/account" : "/login"} className={cn("border px-4 py-2 transition-colors", controlTone)}>
              {isAuthenticated ? t("header.myAccount") : t("header.signIn")}
            </Link>
            {!isAuthenticated ? <Link href="/register" className={cn("border px-4 py-2 transition-colors", controlTone)}>{t("header.createAccount")}</Link> : null}
            <button onClick={() => setSearchOpen(true)} className={cn("ms-3 flex items-center gap-2 border-b py-2", transparent ? "border-white/60" : "border-ink/30")}>
              <Search className="h-4 w-4" /> {t("header.search")}
            </button>
          </div>

          <Link href="/" className={cn("flex min-w-[220px] flex-col items-center justify-center", textTone)}>
            {logo ? (
              <Image src={logo} alt={storeName} width={210} height={88} className={cn("h-[76px] w-auto object-contain", transparent && "brightness-0 invert")} />
            ) : (
              <>
                <span className="font-serif text-4xl font-semibold tracking-[0.12em]">{storeName}</span>
                <span className="mt-1 text-[9px] uppercase tracking-[0.46em] opacity-75">lingerie</span>
              </>
            )}
          </Link>

          <div className={cn("flex items-center justify-end gap-4 text-[11px]", textTone)}>
            <Link href="/shop?sale=1" className={cn("border px-6 py-2 transition-colors", controlTone)}>{t("footer.sale")}</Link>
            <span className="font-medium">SYP</span>
            <LanguageToggle className={cn("rounded-none", transparent && "border-white/45 bg-black/10 text-white [&_svg]:text-white")} />
            <Link href="/cart" className="relative p-2" aria-label={t("header.bag")}>
              <ShoppingBag className="h-5 w-5" />
              {count > 0 ? <span className="absolute end-0 top-0 grid h-4 min-w-4 place-items-center rounded-full bg-gold px-1 text-[9px] text-white">{count}</span> : null}
            </Link>
          </div>
        </div>

        <nav className={cn("hidden items-center justify-center gap-7 overflow-hidden border-t pb-4 pt-3 text-[12px] lg:flex", transparent ? "border-white/20 text-white" : "border-line text-charcoal")}>
          <Link href="/shop" className="transition-opacity hover:opacity-60">{t("nav.shop")}</Link>
          {links.slice(0, 11).map((item) => <Link key={item.id} href={item.url} className="whitespace-nowrap transition-opacity hover:opacity-60">{navLabel(locale, item.label)}</Link>)}
        </nav>

        <div className="grid h-[72px] grid-cols-[1fr_auto_1fr] items-center lg:hidden">
          <button onClick={() => setMenuOpen(true)} className={cn("justify-self-start p-2", textTone)} aria-label={t("header.openMenu")}><Menu className="h-6 w-6" /></button>
          <Link href="/" className={cn("max-w-[170px] text-center", textTone)}>
            {logo ? <Image src={logo} alt={storeName} width={150} height={60} className={cn("mx-auto h-14 w-auto object-contain", transparent && "brightness-0 invert")} /> : <span className="font-serif text-2xl font-semibold">{storeName}</span>}
          </Link>
          <div className={cn("flex items-center justify-self-end", textTone)}>
            <button onClick={() => setSearchOpen(true)} className="p-2" aria-label={t("header.search")}><Search className="h-5 w-5" /></button>
            <Link href="/cart" className="relative p-2" aria-label={t("header.bag")}><ShoppingBag className="h-5 w-5" />{count > 0 ? <span className="absolute end-0 top-0 grid h-4 min-w-4 place-items-center rounded-full bg-gold px-1 text-[9px] text-white">{count}</span> : null}</Link>
          </div>
        </div>
      </div>

      <div className={cn("fixed inset-0 z-50 max-w-[100dvw] overflow-hidden lg:hidden", menuOpen ? "pointer-events-auto" : "pointer-events-none")} aria-hidden={!menuOpen}>
        <button className={cn("absolute inset-0 bg-black/55 transition-opacity", menuOpen ? "opacity-100" : "opacity-0")} onClick={() => setMenuOpen(false)} aria-label={t("header.closeMenu")} />
        <aside className={cn(
          "absolute top-0 flex h-dvh w-[min(88dvw,24rem)] flex-col bg-[#f5f0e7] text-ink shadow-2xl transition-transform duration-500",
          isRtl ? "right-0" : "left-0",
          menuOpen ? "translate-x-0" : isRtl ? "translate-x-full" : "-translate-x-full",
        )}>
          <div className="flex h-[76px] items-center justify-between border-b border-ink/15 px-5">
            <span className="font-serif text-2xl font-semibold">{storeName}</span>
            <button onClick={() => setMenuOpen(false)} className="border border-ink/20 p-2" aria-label={t("header.closeMenu")}><X className="h-5 w-5" /></button>
          </div>
          <nav className="flex-1 overflow-y-auto px-5 py-6">
            <Link href="/shop" className="block border-b border-ink/10 py-3 font-serif text-xl">{t("nav.shop")}</Link>
            {links.map((item) => <Link key={item.id} href={item.url} className="block border-b border-ink/10 py-3 font-serif text-xl">{navLabel(locale, item.label)}</Link>)}
            <div className="mt-7 grid grid-cols-2 gap-2 text-center text-xs">
              <Link href={isAuthenticated ? "/account" : "/login"} className="border border-ink/25 px-3 py-3">{isAuthenticated ? t("header.myAccount") : t("header.signIn")}</Link>
              <Link href="/shop?sale=1" className="border border-ink/25 px-3 py-3">{t("footer.sale")}</Link>
            </div>
          </nav>
          <div className="flex items-center justify-between border-t border-ink/15 px-5 py-4"><span className="text-xs">SYP</span><LanguageToggle className="rounded-none" /></div>
        </aside>
      </div>

      <Dialog open={searchOpen} onOpenChange={setSearchOpen}>
        <DialogContent className="max-w-2xl rounded-none border-0 bg-[#f5f0e7] p-8 shadow-2xl">
          <DialogTitle className="font-serif text-3xl">{t("header.searchTitle", { brand: storeName })}</DialogTitle>
          <form onSubmit={submitSearch} className="mt-6 flex border-b border-ink">
            <input autoFocus value={term} onChange={(event) => setTerm(event.target.value)} placeholder={t("header.searchPlaceholder")} className="h-12 min-w-0 flex-1 bg-transparent outline-none" />
            <button type="submit" className="px-4"><Search className="h-5 w-5" /></button>
          </form>
        </DialogContent>
      </Dialog>
    </header>
  );
}

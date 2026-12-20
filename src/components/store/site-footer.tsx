"use client";

import Link from "next/link";
import { Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { useSettings } from "@/components/providers";
import { useCategories, useNavigation } from "@/lib/hooks";
import { brandName, pageLabel } from "@/lib/i18n";
import { useLocale } from "@/lib/i18n/locale-provider";
import { NewsletterForm } from "./newsletter-form";

function InstagramGlyph({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className={className} aria-hidden="true">
      <rect x="3.5" y="3.5" width="17" height="17" rx="4.5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17" cy="7" r="1" fill="currentColor" stroke="none" />
    </svg>
  );
}

function FacebookGlyph({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M13.5 21v-7h2.4l.4-3h-2.8V9.1c0-.9.2-1.5 1.5-1.5h1.5V4.9c-.3 0-1.2-.1-2.2-.1-2.2 0-3.7 1.3-3.7 3.8V11H8.2v3h2.4v7h2.9z" />
    </svg>
  );
}

export function SiteFooter() {
  const settings = useSettings();
  const { locale, t, pick } = useLocale();
  const { data: navigation } = useNavigation();
  const { data: categories } = useCategories();

  const topLevel = (categories ?? []).filter((category) => !category.parent_id).slice(0, 5);
  const footerLinks = navigation?.footer ?? [];
  const storeName = brandName(locale, settings);
  const address = pick(settings.address_ar, settings.address);

  return (
    <footer className="mt-24 border-t border-white/15 bg-ink text-cream [&_.border-line]:border-white/15 [&_.text-charcoal]:text-cream/75 [&_.text-ink]:text-cream [&_.text-stone]:text-cream/55">
      <div className="container-luxe py-14 md:py-16">
        <div className="grid gap-12 md:grid-cols-2 lg:grid-cols-4 lg:gap-8">
          <div className="lg:pe-8">
            <Link href="/" className="font-serif text-4xl text-cream">
              {storeName}
            </Link>
            <p className="mt-4 max-w-xs text-[13px] leading-relaxed text-cream/65">
              {pick(settings.footer_text_ar, settings.footer_text)}
            </p>
            <div className="mt-6 flex items-center gap-3">
              {settings.instagram_handle ? (
                <a
                  href={`https://instagram.com/${settings.instagram_handle.replace("@", "")}`}
                  target="_blank"
                  rel="noreferrer"
                  className="flex h-9 w-9 items-center justify-center border border-line text-charcoal transition-colors hover:border-ink hover:text-ink"
                  aria-label="Instagram"
                >
                  <InstagramGlyph className="h-4 w-4" />
                </a>
              ) : null}
              {settings.facebook ? (
                <a
                  href={settings.facebook}
                  target="_blank"
                  rel="noreferrer"
                  className="flex h-9 w-9 items-center justify-center border border-line text-charcoal transition-colors hover:border-ink hover:text-ink"
                  aria-label="Facebook"
                >
                  <FacebookGlyph className="h-4 w-4" />
                </a>
              ) : null}
              {settings.email ? (
                <a
                  href={`mailto:${settings.email}`}
                  className="flex h-9 w-9 items-center justify-center border border-line text-charcoal transition-colors hover:border-ink hover:text-ink"
                  aria-label="Email"
                >
                  <Mail className="h-4 w-4" />
                </a>
              ) : null}
            </div>
          </div>

          <div>
            <p className="eyebrow mb-5">{t("footer.shop")}</p>
            <ul className="space-y-3 text-[13px] text-charcoal">
              <li><Link href="/shop" className="link-line">{t("footer.allPieces")}</Link></li>
              {topLevel.map((category) => (
                <li key={category.id}>
                  <Link href={`/categories/${category.slug}`} className="link-line">{category.name}</Link>
                </li>
              ))}
              <li><Link href="/shop?sale=1" className="link-line">{t("footer.sale")}</Link></li>
            </ul>
          </div>

          <div>
            <p className="eyebrow mb-5">{t("footer.house")}</p>
            <ul className="space-y-3 text-[13px] text-charcoal">
              {footerLinks.map((item) => (
                <li key={item.id}>
                  <Link href={item.url} className="link-line">{pageLabel(locale, item.label)}</Link>
                </li>
              ))}
              <li><Link href="/track" className="link-line">{t("footer.trackOrder")}</Link></li>
              <li><Link href="/pages/shipping-returns" className="link-line">{t("footer.delivery")}</Link></li>
            </ul>
          </div>

          <div>
            <p className="eyebrow mb-5">{t("footer.stayClose")}</p>
            <p className="mb-4 text-[13px] leading-relaxed text-stone">{t("footer.newsletterCopy")}</p>
            <NewsletterForm compact />
            <ul className="mt-7 space-y-3 text-[13px] text-charcoal">
              {settings.phone ? (
                <li className="flex items-center gap-2.5">
                  <Phone className="h-3.5 w-3.5 text-stone" />
                  <a href={`tel:${settings.phone.replace(/\s/g, "")}`} className="link-line" dir="ltr">
                    {settings.phone}
                  </a>
                </li>
              ) : null}
              {settings.email ? (
                <li className="flex items-center gap-2.5">
                  <Mail className="h-3.5 w-3.5 text-stone" />
                  <a href={`mailto:${settings.email}`} className="link-line">{settings.email}</a>
                </li>
              ) : null}
              {address ? (
                <li className="flex items-start gap-2.5">
                  <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-stone" />
                  <span>{address}</span>
                </li>
              ) : null}
            </ul>
          </div>
        </div>
      </div>

      <div className="border-t border-line">
        <div className="container-luxe flex flex-col items-center justify-between gap-3 py-5 text-[10px] uppercase tracking-[0.16em] text-stone sm:flex-row">
          <p>{t("footer.rights", { year: new Date().getFullYear(), brand: storeName })}</p>
          <p>{t("footer.payments")}</p>
          <Link href="/admin" className="transition-colors hover:text-ink">{t("footer.studioLogin")}</Link>
        </div>
      </div>
      {settings.whatsapp ? (
        <a
          href={`https://wa.me/${settings.whatsapp.replace(/\D/g, "")}`}
          target="_blank"
          rel="noreferrer"
          aria-label="WhatsApp"
          className="fixed bottom-5 end-5 z-30 grid h-14 w-14 place-items-center rounded-full border border-white/70 bg-cream text-ink shadow-xl transition-transform hover:scale-105"
        >
          <MessageCircle className="h-6 w-6" />
        </a>
      ) : null}
    </footer>
  );
}

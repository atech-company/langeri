"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import type { Banner } from "@/lib/types";
import { useLocale } from "@/lib/i18n/locale-provider";
import { cn } from "@/lib/utils";

export function Hero({ banners }: { banners: Banner[] }) {
  const { isRtl, t, pick } = useLocale();
  const slides = banners.filter((banner) => banner.position === "hero");
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (slides.length <= 1) return;
    const timer = setInterval(() => setIndex((current) => (current + 1) % slides.length), 7000);
    return () => clearInterval(timer);
  }, [slides.length]);

  if (slides.length === 0) {
    return (
      <section className="relative flex h-[60vh] min-h-[420px] items-center bg-sand">
        <div className="container-luxe">
          <p className="eyebrow">{t("brand.name")}</p>
          <h1 className="mt-4 max-w-2xl font-serif text-4xl leading-tight sm:text-6xl">
            {t("home.heroFallbackTitle")}
          </h1>
          <Link href="/shop" className="mt-8 inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.2em]">
            {t("home.heroFallbackCta")}
            <ArrowRight className="h-4 w-4 rtl:rotate-180" />
          </Link>
        </div>
      </section>
    );
  }

  const active = slides[index];
  const eyebrow = pick(active.eyebrow_ar, active.eyebrow);
  const title = pick(active.title_ar, active.title);
  const subtitle = pick(active.subtitle_ar, active.subtitle);
  const ctaLabel = pick(active.cta_label_ar, active.cta_label);

  return (
    <section className="relative h-[100svh] min-h-[560px] w-full overflow-hidden bg-sand lg:min-h-[680px]">
      {slides.map((banner, slideIndex) => (
        <div
          key={banner.id}
          className={cn(
            "absolute inset-0 transition-opacity duration-[1200ms] ease-out",
            slideIndex === index ? "opacity-100" : "opacity-0",
          )}
          aria-hidden={slideIndex !== index}
        >
          {banner.image_url ? (
            <Image
              src={banner.image_url}
              alt={pick(banner.title_ar, banner.title) || t("home.heroAlt", { brand: t("brand.name") })}
              fill
              priority={slideIndex === 0}
              sizes="100vw"
              className="object-cover"
            />
          ) : null}
          {/* The copy sits on the inline start, so the scrim follows the direction. */}
          <div
            className={cn(
              "absolute inset-0 via-black/25 to-transparent from-black/70",
              isRtl ? "bg-gradient-to-l" : "bg-gradient-to-r",
            )}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-ink/30 via-transparent to-transparent" />
        </div>
      ))}

      <div className="container-luxe relative z-10 flex h-full items-center pt-20 lg:pt-36">
        <div className={cn("max-w-xl text-white", isRtl ? "ms-auto text-right" : "me-auto text-left")}>
          {eyebrow ? (
            <p className="mb-4 text-[10px] uppercase tracking-[0.3em] text-cream/80">{eyebrow}</p>
          ) : null}
          {title ? (
            <h1 key={active.id} className="animate-fade-up font-serif text-[2.5rem] font-semibold leading-[1.12] sm:text-6xl lg:text-[4rem]">
              {title}
            </h1>
          ) : null}
          {subtitle ? (
            <p className="mt-5 max-w-md text-[13px] leading-relaxed text-cream/80 sm:text-sm">{subtitle}</p>
          ) : null}
          {ctaLabel && active.cta_url ? (
            <Link
              href={active.cta_url}
              className="group mt-8 inline-flex h-11 items-center gap-3 border border-white bg-gold/90 px-7 text-[12px] text-white transition-colors hover:bg-white hover:text-ink"
            >
              {ctaLabel}
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1" />
            </Link>
          ) : null}
        </div>
      </div>

      {slides.length > 1 ? (
        <>
          <div className="absolute bottom-6 left-1/2 z-10 flex -translate-x-1/2 items-center gap-2">
            {slides.map((banner, slideIndex) => (
              <button
                key={banner.id}
                type="button"
                onClick={() => setIndex(slideIndex)}
                aria-label={t("home.slide", { number: slideIndex + 1 })}
                className={cn(
                  "h-px transition-all duration-500",
                  slideIndex === index ? "w-10 bg-cream" : "w-5 bg-cream/40 hover:bg-cream/70",
                )}
              />
            ))}
          </div>

          <div className="absolute inset-y-0 left-0 right-0 z-10 hidden items-center justify-between px-6 lg:flex">
            <button
              type="button"
              onClick={() => setIndex((current) => (current - 1 + slides.length) % slides.length)}
              className="flex h-10 w-10 items-center justify-center border border-cream/30 text-cream/80 transition-colors hover:border-cream hover:text-cream"
              aria-label={t("home.prevSlide")}
            >
              <ChevronLeft className="h-4 w-4 rtl:rotate-180" />
            </button>
            <button
              type="button"
              onClick={() => setIndex((current) => (current + 1) % slides.length)}
              className="flex h-10 w-10 items-center justify-center border border-cream/30 text-cream/80 transition-colors hover:border-cream hover:text-cream"
              aria-label={t("home.nextSlide")}
            >
              <ChevronRight className="h-4 w-4 rtl:rotate-180" />
            </button>
          </div>
        </>
      ) : null}
    </section>
  );
}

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
    <section dir="ltr" className="relative h-[100dvh] min-h-[640px] w-full overflow-hidden bg-black text-white">
      {slides.map((banner, slideIndex) => (
        <div
          key={banner.id}
          className={cn(
            "absolute inset-0 grid grid-rows-[52%_48%] bg-black transition-opacity duration-[1200ms] ease-out md:grid-cols-2 md:grid-rows-1",
            slideIndex === index ? "opacity-100" : "opacity-0",
          )}
          aria-hidden={slideIndex !== index}
        >
          <div className="relative overflow-hidden pt-[72px] lg:pt-[136px]">
            {banner.image_url ? (
              <Image
                src={banner.image_url}
                alt={pick(banner.title_ar, banner.title) || t("home.heroAlt", { brand: t("brand.name") })}
                fill
                priority={slideIndex === 0}
                sizes="(max-width: 768px) 100vw, 50vw"
                className="object-cover object-top"
              />
            ) : null}
            <div className="absolute inset-0 bg-gradient-to-t from-black/25 via-transparent to-black/10" />
          </div>
        </div>
      ))}

      <div className="pointer-events-none relative z-10 grid h-full grid-rows-[52%_48%] md:grid-cols-2 md:grid-rows-1">
        <div />
        <div className="flex items-center justify-center px-6 pb-8 pt-3 md:px-12 md:pb-14 md:pt-[136px] lg:px-20">
        <div dir={isRtl ? "rtl" : "ltr"} className="pointer-events-auto flex w-full max-w-xl flex-col items-center text-center text-white">
          {eyebrow ? (
            <p className="mb-4 text-[10px] uppercase tracking-[0.3em] text-cream/80">{eyebrow}</p>
          ) : null}
          {title ? (
            <h1 key={active.id} className="animate-fade-up font-serif text-[2.5rem] font-semibold leading-[1.12] sm:text-6xl lg:text-[4rem]">
              {title}
            </h1>
          ) : null}
          {subtitle ? (
            <p className="mt-5 max-w-md text-[15px] leading-relaxed text-cream/80 sm:text-lg">{subtitle}</p>
          ) : null}
          {ctaLabel && active.cta_url ? (
            <Link
              href={active.cta_url}
              className="group mt-8 inline-flex items-center gap-2 border-b-2 border-white bg-transparent pb-1 text-[15px] uppercase tracking-[0.12em] text-white transition-opacity hover:opacity-70"
            >
              {ctaLabel}
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1" />
            </Link>
          ) : null}
        </div></div>
      </div>

      {slides.length > 1 ? (
        <>
          <div className="absolute right-4 top-1/2 z-20 flex -translate-y-1/2 flex-col items-center gap-1.5 md:right-7">
            {slides.map((banner, slideIndex) => (
              <button
                key={banner.id}
                type="button"
                onClick={() => setIndex(slideIndex)}
                aria-label={t("home.slide", { number: slideIndex + 1 })}
                className={cn(
                  "rounded-full transition-all duration-500",
                  slideIndex === index ? "h-8 w-[3px] bg-white" : "h-1.5 w-1.5 bg-white/60 hover:bg-white/85",
                )}
              />
            ))}
          </div>

          <div className="absolute inset-y-0 left-0 right-0 z-10 hidden items-center justify-between px-6 xl:flex">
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

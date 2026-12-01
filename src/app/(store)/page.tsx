"use client";

import Image from "next/image";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, Banknote, MapPin, Package, Truck } from "lucide-react";
import { store } from "@/lib/api";
import { useCategories, useCollections, useHome } from "@/lib/hooks";
import { mediaUrl } from "@/lib/utils";
import type { Banner } from "@/lib/types";
import { useSettings } from "@/components/providers";
import { useLocale } from "@/lib/i18n/locale-provider";
import { Hero } from "@/components/store/hero";
import { ProductGrid } from "@/components/store/product-card";
import { SectionHeading } from "@/components/store/section-heading";
import { NewsletterForm } from "@/components/store/newsletter-form";
import { ErrorState, Skeleton } from "@/components/ui/misc";

const valueProps = [
  { icon: Truck, title: "home.value1.title", copy: "home.value1.copy" },
  { icon: Banknote, title: "home.value2.title", copy: "home.value2.copy" },
  { icon: Package, title: "home.value3.title", copy: "home.value3.copy" },
  { icon: MapPin, title: "home.value4.title", copy: "home.value4.copy" },
] as const;

export default function HomePage() {
  const settings = useSettings();
  const { t, pick } = useLocale();
  const home = useHome();
  const { data: categories = [] } = useCategories();
  const { data: collections = [] } = useCollections();
  const { data: banners = [] } = useQuery({
    queryKey: ["banners"],
    queryFn: async () => (await store.get<Banner[]>("/banners")).data,
    staleTime: 5 * 60_000,
  });

  if (home.isError) {
    return (
      <div className="container-luxe py-24">
        <ErrorState message={t("home.error")} onRetry={() => void home.refetch()} />
      </div>
    );
  }

  const data = home.data;
  const heroBanners = banners.filter((banner) => banner.position === "hero");
  const promoPrimary = banners.find((banner) => banner.position === "promo_primary");
  const promoSecondary = banners.find((banner) => banner.position === "promo_secondary");
  const editorial = banners.find((banner) => banner.position === "editorial");

  const pool = [...(data?.new_arrivals ?? []), ...(data?.best_sellers ?? []), ...(data?.featured ?? [])];
  const featuredCategories = categories.filter((category) => !category.parent_id).slice(0, 4);
  const featuredCollections = collections.filter((collection) => collection.is_featured).slice(0, 3);

  function imageFor(name?: string) {
    if (!name) return pool[0]?.images?.[0]?.url ?? pool[0]?.thumbnail_url ?? heroBanners[0]?.image_url ?? null;
    const match =
      pool.find((product) => product.category?.name === name) ??
      pool.find((product) => product.category?.name?.toLowerCase().includes(name.toLowerCase()));
    return match?.images?.[0]?.url ?? match?.thumbnail_url ?? heroBanners[0]?.image_url ?? null;
  }

  const instagramImages = (data?.featured ?? [])
    .flatMap((product) => product.images?.map((image) => image.url) ?? [])
    .filter(Boolean)
    .slice(0, 6);

  return (
    <>
      <Hero banners={heroBanners} />

      {/* Value strip */}
      <section className="border-b border-line bg-ivory">
        <div className="container-luxe grid grid-cols-2 gap-6 py-8 md:grid-cols-4 md:gap-8">
          {valueProps.map(({ icon: Icon, title, copy }) => (
            <div key={title} className="flex items-start gap-3">
              <Icon className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
              <div>
                <p className="text-[10px] uppercase tracking-[0.16em] text-ink">{t(title)}</p>
                <p className="mt-1 text-[11px] leading-relaxed text-stone">{t(copy)}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Categories */}
      <section className="container-luxe pt-16 md:pt-20">
        <SectionHeading
          eyebrow={t("home.categories.eyebrow")}
          title={t("home.categories.title")}
          description={t("home.categories.description")}
          href="/shop"
          linkLabel={t("home.categories.link")}
        />
        <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4 lg:gap-6">
          {home.isLoading
            ? Array.from({ length: 4 }).map((_, index) => <Skeleton key={index} className="aspect-[4/5]" />)
            : featuredCategories.map((category) => {
                const image = imageFor(category.name);
                return (
                  <Link
                    key={category.id}
                    href={`/categories/${category.slug}`}
                    className="group relative block aspect-[4/5] overflow-hidden bg-sand"
                  >
                    {image ? (
                      <Image
                        src={image}
                        alt={category.name}
                        fill
                        sizes="(max-width: 640px) 50vw, 25vw"
                        className="object-cover transition-transform duration-[900ms] group-hover:scale-105"
                      />
                    ) : null}
                    <div className="absolute inset-0 bg-gradient-to-t from-ink/65 via-ink/10 to-transparent" />
                    <div className="absolute inset-x-0 bottom-0 p-5">
                      <p className="font-serif text-xl text-cream">{category.name}</p>
                      <p className="mt-0.5 text-[10px] uppercase tracking-[0.16em] text-cream/70">
                        {t("home.pieces", { count: category.products_count ?? 0 })}
                      </p>
                    </div>
                  </Link>
                );
              })}
        </div>
      </section>

      {/* New arrivals */}
      <section className="container-luxe pt-20">
        <SectionHeading eyebrow={t("home.newIn.eyebrow")} title={t("home.newIn.title")} href="/shop?sort=newest" />
        <div className="mt-8">
          {home.isLoading ? (
            <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
              {Array.from({ length: 4 }).map((_, index) => (
                <Skeleton key={index} className="aspect-[3/4]" />
              ))}
            </div>
          ) : (
            <ProductGrid products={data?.new_arrivals ?? []} priorityCount={2} />
          )}
        </div>
      </section>

      {/* Promo pair */}
      <section className="container-luxe pt-20">
        <div className="grid gap-4 md:grid-cols-12 lg:gap-6">
          {[
            { banner: promoPrimary, href: promoPrimary?.cta_url ?? "/shop", span: "md:col-span-7" },
            { banner: promoSecondary, href: promoSecondary?.cta_url ?? "/shop", span: "md:col-span-5" },
          ].map(({ banner, href, span }, index) => (
            <Link
              key={index}
              href={href}
              className={`group relative block aspect-[4/5] overflow-hidden bg-sand sm:aspect-[16/11] ${span}`}
            >
              {banner?.image_url ? (
                <Image
                  src={banner.image_url}
                  alt={pick(banner.title_ar, banner.title) || t("brand.name")}
                  fill
                  sizes="(max-width: 768px) 100vw, 55vw"
                  className="object-cover transition-transform duration-[1100ms] group-hover:scale-105"
                />
              ) : null}
              <div className="absolute inset-0 bg-gradient-to-t from-ink/60 via-ink/10 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-6 sm:p-8">
                {banner?.eyebrow || banner?.eyebrow_ar ? (
                  <p className="text-[9px] uppercase tracking-[0.24em] text-cream/70">
                    {pick(banner?.eyebrow_ar, banner?.eyebrow)}
                  </p>
                ) : null}
                <p className="mt-2 font-serif text-2xl text-cream sm:text-3xl">
                  {pick(banner?.title_ar, banner?.title)}
                </p>
                <span className="mt-4 inline-flex items-center gap-2 text-[10px] uppercase tracking-[0.2em] text-cream">
                  {pick(banner?.cta_label_ar, banner?.cta_label) || t("home.discover")}
                  <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Best sellers */}
      <section className="container-luxe pt-20">
        <SectionHeading eyebrow={t("home.best.eyebrow")} title={t("home.best.title")} href="/shop?sort=popular" />
        <div className="mt-8">
          {home.isLoading ? (
            <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
              {Array.from({ length: 4 }).map((_, index) => (
                <Skeleton key={index} className="aspect-[3/4]" />
              ))}
            </div>
          ) : (
            <ProductGrid products={(data?.best_sellers ?? []).slice(0, 4)} />
          )}
        </div>
      </section>

      {/* Collections */}
      <section className="mt-20 border-y border-line bg-ivory py-16 md:py-20">
        <div className="container-luxe">
          <SectionHeading
            eyebrow={t("home.collections.eyebrow")}
            title={t("home.collections.title")}
            href="/collections"
            linkLabel={t("home.collections.link")}
          />
          <div className="mt-8 grid gap-4 md:grid-cols-3 lg:gap-6">
            {featuredCollections.map((collection, index) => {
              const image =
                mediaUrl(collection.image) ??
                [promoPrimary, promoSecondary, editorial][index % 3]?.image_url ??
                heroBanners[0]?.image_url;
              return (
                <Link
                  key={collection.id}
                  href={`/collections/${collection.slug}`}
                  className="group relative block aspect-[3/4] overflow-hidden bg-sand"
                >
                  {image ? (
                    <Image
                      src={image}
                      alt={collection.name}
                      fill
                      sizes="(max-width: 768px) 100vw, 33vw"
                      className="object-cover transition-transform duration-[1100ms] group-hover:scale-105"
                    />
                  ) : null}
                  <div className="absolute inset-0 bg-gradient-to-t from-ink/60 via-transparent to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 p-6">
                    <p className="font-serif text-2xl text-cream">{collection.name}</p>
                    <span className="mt-2 inline-flex items-center gap-2 text-[9px] uppercase tracking-[0.2em] text-cream/80">
                      {t("home.explore")} <ArrowRight className="h-3 w-3 rtl:rotate-180" />
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Editorial */}
      {editorial ? (
        <section className="container-luxe pt-20">
          <div className="grid overflow-hidden bg-sand md:grid-cols-2">
            <div className="relative min-h-[320px] md:min-h-[460px]">
              {editorial.image_url ? (
                <Image
                  src={editorial.image_url}
                  alt={pick(editorial.title_ar, editorial.title) || t("brand.name")}
                  fill
                  sizes="(max-width: 768px) 100vw, 50vw"
                  className="object-cover"
                />
              ) : null}
            </div>
            <div className="flex flex-col justify-center px-8 py-12 md:px-14">
              {editorial.eyebrow || editorial.eyebrow_ar ? (
                <p className="eyebrow">{pick(editorial.eyebrow_ar, editorial.eyebrow)}</p>
              ) : null}
              <h2 className="mt-4 font-serif text-3xl leading-tight text-ink sm:text-4xl">
                {pick(editorial.title_ar, editorial.title)}
              </h2>
              {editorial.subtitle || editorial.subtitle_ar ? (
                <p className="mt-5 max-w-md text-sm leading-relaxed text-stone">
                  {pick(editorial.subtitle_ar, editorial.subtitle)}
                </p>
              ) : null}
              <Link
                href={editorial.cta_url ?? "/pages/about-us"}
                className="group mt-8 inline-flex w-fit items-center gap-2 border-b border-ink pb-1 text-[10px] uppercase tracking-[0.2em] text-ink"
              >
                {pick(editorial.cta_label_ar, editorial.cta_label) || t("home.ourStory")}
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1" />
              </Link>
            </div>
          </div>
        </section>
      ) : null}

      {/* Trending */}
      <section className="container-luxe pt-20">
        <SectionHeading eyebrow={t("home.trending.eyebrow")} title={t("home.trending.title")} href="/shop?sort=popular" />
        <div className="mt-8">
          {home.isLoading ? (
            <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
              {Array.from({ length: 4 }).map((_, index) => (
                <Skeleton key={index} className="aspect-[3/4]" />
              ))}
            </div>
          ) : (
            <ProductGrid products={(data?.trending ?? []).slice(0, 4)} />
          )}
        </div>
      </section>

      {/* On sale */}
      {(data?.on_sale ?? []).length > 0 ? (
        <section className="container-luxe pt-20">
          <SectionHeading eyebrow={t("home.sale.eyebrow")} title={t("home.sale.title")} href="/shop?sale=1" />
          <div className="mt-8">
            <ProductGrid products={(data?.on_sale ?? []).slice(0, 4)} />
          </div>
        </section>
      ) : null}

      {/* Instagram */}
      <section className="pt-20">
        <div className="container-luxe">
          <SectionHeading
            eyebrow={t("home.instagram.eyebrow")}
            title={`@${settings.instagram_handle ?? "queen_.lingerie"}`}
            href={
              settings.instagram
                ? `https://instagram.com/${settings.instagram_handle ?? "queen_.lingerie"}`
                : undefined
            }
            linkLabel={t("home.instagram.link")}
          />
        </div>
        <div className="mt-8 grid grid-cols-3 gap-1 sm:grid-cols-6">
          {instagramImages.map((image, index) => (
            <div key={`${image}-${index}`} className="relative aspect-square overflow-hidden bg-sand">
              <Image
                src={image}
                alt={`${t("brand.name")} — Instagram`}
                fill
                sizes="(max-width: 640px) 33vw, 16vw"
                className="object-cover transition-transform duration-700 hover:scale-105"
              />
            </div>
          ))}
        </div>
      </section>

      {/* Newsletter */}
      {settings.newsletter_enabled !== "0" ? (
        <section className="container-luxe pt-20">
          <div className="mx-auto max-w-xl text-center">
            <p className="eyebrow">{t("home.newsletter.eyebrow")}</p>
            <h2 className="mt-3 font-serif text-3xl text-ink sm:text-4xl">
              {t("home.newsletter.title", { brand: t("brand.name") })}
            </h2>
            <p className="mt-3 text-[13px] leading-relaxed text-stone">{t("home.newsletter.copy")}</p>
            <NewsletterForm className="mx-auto mt-7 max-w-md text-start" />
          </div>
        </section>
      ) : null}
    </>
  );
}

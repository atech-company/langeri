"use client";

import Image from "next/image";
import Link from "next/link";
import { Heart } from "lucide-react";
import { useAuth, useSettings } from "@/components/providers";
import { useToggleWishlist, useWishlist } from "@/lib/hooks";
import { useLocale } from "@/lib/i18n/locale-provider";
import type { Product } from "@/lib/types";
import { cn, formatMoney, toNumber } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";

export function ProductCard({
  product,
  priority = false,
  className,
}: {
  product: Product;
  priority?: boolean;
  className?: string;
}) {
  const { isAuthenticated } = useAuth();
  const settings = useSettings();
  const { t } = useLocale();
  const { data: wishlist } = useWishlist();
  const toggle = useToggleWishlist();

  const saved = (wishlist ?? []).some((item) => item.id === product.id);
  const primary = product.images?.[0]?.url ?? product.thumbnail_url ?? null;
  const secondary = product.images?.[1]?.url ?? null;

  const price = toNumber(product.price);
  const sale = product.sale_price ? toNumber(product.sale_price) : null;
  const effective = sale && sale < price ? sale : price;
  const discount = sale && sale < price ? Math.round((1 - sale / price) * 100) : null;

  const variants = product.variants ?? [];
  const soldOut = variants.length > 0 && variants.every((variant) => variant.stock <= 0);

  const colors = Array.from(
    new Set(
      variants
        .flatMap((variant) => variant.attributeValues ?? [])
        .filter((value) => value.hex)
        .map((value) => value.hex as string),
    ),
  ).slice(0, 4);

  return (
    <div className={cn("group relative", className)}>
      <Link href={`/products/${product.slug}`} className="block">
        <div className="relative aspect-[3/4] overflow-hidden bg-sand">
          {primary ? (
            <Image
              src={primary}
              alt={product.name}
              fill
              priority={priority}
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
              className={cn(
                "object-cover transition-all duration-[900ms] ease-out",
                secondary ? "group-hover:opacity-0" : "group-hover:scale-[1.04]",
              )}
            />
          ) : (
            <div className="flex h-full items-center justify-center font-serif text-2xl tracking-[0.3em] text-stone/50">
              {t("brand.name")}
            </div>
          )}

          {secondary ? (
            <Image
              src={secondary}
              alt={t("product.alt", { name: product.name })}
              fill
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
              className="object-cover opacity-0 transition-opacity duration-[900ms] ease-out group-hover:opacity-100"
            />
          ) : null}

          <div className="absolute start-3 top-3 flex flex-col items-start gap-1.5">
            {product.is_new_arrival ? <Badge variant="default" size="sm">{t("product.new")}</Badge> : null}
            {discount ? <Badge variant="blush" size="sm">−{discount}%</Badge> : null}
            {soldOut ? <Badge variant="neutral" size="sm">{t("product.waitlist")}</Badge> : null}
          </div>

          <div className="absolute inset-x-0 bottom-0 translate-y-full bg-cream/95 py-2.5 text-center text-[10px] uppercase tracking-[0.2em] text-ink backdrop-blur transition-transform duration-300 group-hover:translate-y-0">
            {t("product.viewPiece")}
          </div>
        </div>

        <div className="pt-3.5">
          {product.category?.name ? (
            <p className="text-[9px] uppercase tracking-[0.2em] text-stone">{product.category.name}</p>
          ) : null}
          <h3 className="mt-1 font-serif text-[17px] leading-snug text-ink">{product.name}</h3>
          <div className="mt-1.5 flex items-baseline gap-2 text-[13px]">
            <span className={cn(sale ? "text-gold" : "text-ink")}>{formatMoney(effective, settings.currency_symbol ?? "ل.س")}</span>
            {sale ? <span className="text-[11px] text-stone line-through">{formatMoney(price, settings.currency_symbol ?? "ل.س")}</span> : null}
          </div>
          {colors.length > 0 ? (
            <div className="mt-2 flex items-center gap-1.5">
              {colors.map((hex) => (
                <span
                  key={hex}
                  className="h-2.5 w-2.5 rounded-full border border-ink/10"
                  style={{ backgroundColor: hex }}
                  aria-hidden
                />
              ))}
            </div>
          ) : null}
        </div>
      </Link>

      <button
        type="button"
        onClick={() => toggle.mutate(product.id)}
        aria-label={saved ? t("product.wishlistRemove") : t("product.wishlistAdd")}
        className={cn(
          "absolute end-2.5 top-2.5 flex h-8 w-8 items-center justify-center rounded-full bg-cream/80 text-ink backdrop-blur transition-all hover:bg-cream",
          !isAuthenticated && "opacity-0 group-hover:opacity-100",
        )}
      >
        <Heart className={cn("h-4 w-4", saved && "fill-rose text-rose")} />
      </button>
    </div>
  );
}

export function ProductGrid({
  products,
  className,
  priorityCount = 0,
}: {
  products: Product[];
  className?: string;
  priorityCount?: number;
}) {
  return (
    <div className={cn("grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 lg:grid-cols-4 lg:gap-x-6", className)}>
      {products.map((product, index) => (
        <ProductCard key={product.id} product={product} priority={index < priorityCount} />
      ))}
    </div>
  );
}

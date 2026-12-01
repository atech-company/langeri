"use client";

import { useMemo, useState, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  Check,
  Heart,
  Minus,
  Plus,
  RotateCcw,
  Ruler,
  ShieldCheck,
  Star,
  Truck,
} from "lucide-react";
import { store } from "@/lib/api";
import { useCart, useSettings } from "@/components/providers";
import { useProduct, useProductReviews, useToggleWishlist, useWishlist } from "@/lib/hooks";
import type { AttributeValue } from "@/lib/types";
import { cn, formatLbp, formatMoney, mediaUrl, toNumber } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/form";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ProductGrid } from "./product-card";
import { Breadcrumbs } from "./page-intro";
import { ErrorState, Skeleton } from "@/components/ui/misc";

function Stars({ value, className }: { value: number; className?: string }) {
  return (
    <span className={cn("flex items-center gap-0.5", className)} aria-label={`${value} out of 5`}>
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          className={cn("h-3.5 w-3.5", star <= Math.round(value) ? "fill-gold text-gold" : "text-line")}
        />
      ))}
    </span>
  );
}

export function ProductDetail({ slug }: { slug: string }) {
  const settings = useSettings();
  const { addItem } = useCart();
  const { data, isLoading, isError, refetch } = useProduct(slug);
  const { data: reviews } = useProductReviews(slug);
  const { data: wishlist } = useWishlist();
  const toggleWishlist = useToggleWishlist();
  const queryClient = useQueryClient();

  const product = data?.product;
  const related = data?.related ?? [];

  const [selection, setSelection] = useState<Record<string, string>>({});
  const [quantity, setQuantity] = useState(1);
  const [activeImage, setActiveImage] = useState(0);
  const [adding, setAdding] = useState(false);
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);
  const [reviewForm, setReviewForm] = useState({ name: "", rating: 5, comment: "" });

  const groups = useMemo(() => {
    const map = new Map<string, { name: string; slug: string; values: AttributeValue[] }>();

    (product?.variants ?? []).forEach((variant) => {
      (variant.attributeValues ?? []).forEach((value) => {
        const key = value.attribute?.slug ?? "option";
        if (!map.has(key)) {
          map.set(key, { name: value.attribute?.name ?? "Option", slug: key, values: [] });
        }
        const group = map.get(key)!;
        if (!group.values.some((existing) => existing.value === value.value)) group.values.push(value);
      });
    });

    return Array.from(map.values());
  }, [product]);

  const variants = useMemo(() => product?.variants ?? [], [product]);

  const selectedVariant = useMemo(() => {
    if (variants.length === 0) return null;
    const matched = variants.filter((variant) =>
      groups.every((group) => {
        const chosen = selection[group.slug];
        if (!chosen) return true;
        return (variant.attributeValues ?? []).some(
          (value) => (value.attribute?.slug ?? "option") === group.slug && value.value === chosen,
        );
      }),
    );

    return (
      matched.find((variant) => variant.stock > 0) ??
      matched[0] ??
      null
    );
  }, [variants, groups, selection]);

  function valueAvailable(groupSlug: string, value: string) {
    return variants.some(
      (variant) =>
        variant.stock > 0 &&
        (variant.attributeValues ?? []).some(
          (attributeValue) =>
            (attributeValue.attribute?.slug ?? "option") === groupSlug && attributeValue.value === value,
        ) &&
        groups.every((group) => {
          if (group.slug === groupSlug) return true;
          const chosen = selection[group.slug];
          if (!chosen) return true;
          return (variant.attributeValues ?? []).some(
            (attributeValue) =>
              (attributeValue.attribute?.slug ?? "option") === group.slug && attributeValue.value === chosen,
          );
        }),
    );
  }

  const submitReview = useMutation({
    mutationFn: async () =>
      store.post(`/products/${slug}/reviews`, {
        name: reviewForm.name,
        rating: reviewForm.rating,
        comment: reviewForm.comment || null,
      }),
    onSuccess: (result) => {
      toast.success(result.message);
      setReviewForm({ name: "", rating: 5, comment: "" });
      void queryClient.invalidateQueries({ queryKey: ["reviews", slug] });
    },
    onError: (error: Error) => toast.error(error.message),
  });

  if (isLoading) {
    return (
      <div className="container-luxe grid gap-10 py-10 lg:grid-cols-2">
        <Skeleton className="aspect-[3/4]" />
        <div className="space-y-4">
          <Skeleton className="h-3 w-24" />
          <Skeleton className="h-10 w-3/4" />
          <Skeleton className="h-4 w-20" />
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-11 w-full" />
        </div>
      </div>
    );
  }

  if (isError || !product) {
    return (
      <div className="container-luxe py-24">
        <ErrorState message="This piece is no longer available." onRetry={() => void refetch()} />
      </div>
    );
  }

  const images = product.images?.length
    ? product.images.map((image) => image.url)
    : [mediaUrl(product.thumbnail) ?? ""].filter(Boolean);

  const basePrice = toNumber(product.price);
  const salePrice = product.sale_price ? toNumber(product.sale_price) : null;
  const variantPrice = selectedVariant
    ? toNumber(selectedVariant.sale_price ?? selectedVariant.price ?? product.sale_price ?? product.price)
    : salePrice ?? basePrice;
  const comparePrice = selectedVariant
    ? selectedVariant.sale_price
      ? toNumber(selectedVariant.price ?? product.price)
      : toNumber(product.price)
    : salePrice
      ? basePrice
      : null;

  const stock = selectedVariant ? selectedVariant.stock : variants.reduce((sum, variant) => sum + variant.stock, 0);
  const soldOut = variants.length > 0 ? stock <= 0 : false;
  const saved = (wishlist ?? []).some((item) => item.id === product.id);
  const approvedReviews = product.reviews ?? reviews ?? [];
  const averageRating =
    data?.average_rating ??
    (approvedReviews.length
      ? approvedReviews.reduce((sum, review) => sum + review.rating, 0) / approvedReviews.length
      : 0);

  const missingSelection = groups.some((group) => !selection[group.slug] && group.values.length > 1);

  async function handleAdd() {
    if (!selectedVariant) {
      toast.error("Please choose your size and colour.");
      return;
    }
    if (missingSelection) {
      toast.error("Please choose your size and colour.");
      return;
    }

    setAdding(true);
    try {
      await addItem(selectedVariant.id, quantity);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not add this piece.");
    } finally {
      setAdding(false);
    }
  }

  return (
    <>
      <div className="border-b border-line bg-ivory">
        <div className="container-luxe py-4">
          <Breadcrumbs
            items={[
              { label: "Shop", href: "/shop" },
              ...(product.category ? [{ label: product.category.name, href: `/categories/${product.category.slug}` }] : []),
              { label: product.name },
            ]}
          />
        </div>
      </div>

      <div className="container-luxe py-8 md:py-12">
        <div className="grid gap-10 lg:grid-cols-2 lg:gap-14">
          {/* Gallery */}
          <div className="flex flex-col-reverse gap-3 md:flex-row">
            <div className="flex gap-2 overflow-x-auto md:flex-col md:overflow-visible no-scrollbar">
              {images.map((image, index) => (
                <button
                  key={`${image}-${index}`}
                  type="button"
                  onClick={() => setActiveImage(index)}
                  className={cn(
                    "relative aspect-[3/4] w-16 shrink-0 overflow-hidden bg-sand md:w-20",
                    activeImage === index ? "ring-1 ring-ink ring-offset-2" : "opacity-70 hover:opacity-100",
                  )}
                >
                  <Image src={image} alt="" fill sizes="80px" className="object-cover" />
                </button>
              ))}
            </div>

            <div className="relative aspect-[3/4] flex-1 overflow-hidden bg-sand">
              {images[activeImage] ? (
                <Image
                  src={images[activeImage]}
                  alt={product.name}
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover"
                />
              ) : null}
              <div className="absolute left-3 top-3 flex flex-col gap-1.5">
                {product.is_new_arrival ? <Badge size="sm">New</Badge> : null}
                {product.discount_percentage ? <Badge variant="blush" size="sm">−{product.discount_percentage}%</Badge> : null}
              </div>
            </div>
          </div>

          {/* Details */}
          <div className="lg:sticky lg:top-28 lg:self-start">
            {product.category ? (
              <Link
                href={`/categories/${product.category.slug}`}
                className="text-[10px] uppercase tracking-[0.2em] text-stone transition-colors hover:text-ink"
              >
                {product.category.name}
              </Link>
            ) : null}

            <h1 className="mt-2 font-serif text-3xl leading-tight text-ink sm:text-[2.6rem]">{product.name}</h1>

            <div className="mt-3 flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-2">
                <Stars value={averageRating || 5} />
                <span className="text-[11px] text-stone">
                  {approvedReviews.length > 0 ? `${approvedReviews.length} reviews` : "New arrival"}
                </span>
              </div>
              {product.sku ? <span className="text-[10px] uppercase tracking-[0.14em] text-stone/70">SKU {product.sku}</span> : null}
            </div>

            <div className="mt-5 flex items-baseline gap-3">
              <span className={cn("text-xl", comparePrice ? "text-rose" : "text-ink")}>
                {formatMoney(variantPrice, settings.currency_symbol ?? "$")}
              </span>
              {comparePrice ? (
                <span className="text-sm text-stone line-through">
                  {formatMoney(comparePrice, settings.currency_symbol ?? "$")}
                </span>
              ) : null}
              <span className="text-[11px] text-stone">
                ≈ {formatLbp(variantPrice, Number(settings.lbp_rate ?? 89500))}
              </span>
            </div>

            {product.short_description ? (
              <p className="mt-5 max-w-lg text-[13.5px] leading-relaxed text-charcoal/85">{product.short_description}</p>
            ) : null}

            {groups.map((group) => (
              <div key={group.slug} className="mt-7">
                <div className="mb-2.5 flex items-center justify-between">
                  <p className="text-[10px] uppercase tracking-[0.18em] text-ink">
                    {group.name}
                    {selection[group.slug] ? <span className="ml-2 normal-case tracking-normal text-stone">— {selection[group.slug]}</span> : null}
                  </p>
                  {group.slug === "size" && product.size_guide ? (
                    <button
                      type="button"
                      onClick={() => setSizeGuideOpen(true)}
                      className="flex items-center gap-1 text-[10px] uppercase tracking-[0.12em] text-stone underline underline-offset-4 hover:text-ink"
                    >
                      <Ruler className="h-3 w-3" /> Size guide
                    </button>
                  ) : null}
                </div>

                <div className="flex flex-wrap gap-2">
                  {group.values.map((value) => {
                    const active = selection[group.slug] === value.value;
                    const available = valueAvailable(group.slug, value.value);
                    return (
                      <button
                        key={`${group.slug}-${value.value}`}
                        type="button"
                        onClick={() => setSelection((current) => ({ ...current, [group.slug]: value.value }))}
                        className={cn(
                          "relative flex min-w-11 items-center justify-center gap-2 border px-3 py-2 text-[12px] transition-colors",
                          active ? "border-ink bg-ink text-cream" : "border-line text-charcoal hover:border-ink",
                          !available && "opacity-50",
                        )}
                        title={value.value}
                      >
                        {value.hex ? (
                          <span
                            className="h-3 w-3 rounded-full border border-ink/10"
                            style={{ backgroundColor: value.hex }}
                            aria-hidden
                          />
                        ) : null}
                        {value.value}
                        {active ? <Check className="h-3 w-3" /> : null}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}

            <div className="mt-7 flex items-stretch gap-3">
              <div className="flex items-center border border-line">
                <button
                  type="button"
                  className="flex h-12 w-10 items-center justify-center text-stone transition-colors hover:text-ink"
                  onClick={() => setQuantity((value) => Math.max(1, value - 1))}
                  aria-label="Decrease quantity"
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>
                <span className="w-8 text-center text-sm">{quantity}</span>
                <button
                  type="button"
                  className="flex h-12 w-10 items-center justify-center text-stone transition-colors hover:text-ink"
                  onClick={() => setQuantity((value) => Math.min(20, value + 1))}
                  aria-label="Increase quantity"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>

              <Button className="h-12 flex-1" onClick={handleAdd} disabled={soldOut || adding} loading={adding}>
                {soldOut ? "Join the waitlist" : "Add to bag"}
              </Button>

              <Button
                variant="outline"
                size="icon"
                className="h-12 w-12"
                onClick={() => toggleWishlist.mutate(product.id)}
                aria-label="Save to wishlist"
              >
                <Heart className={cn("h-4 w-4", saved && "fill-rose text-rose")} />
              </Button>
            </div>

            {stock > 0 && stock <= 5 ? (
              <p className="mt-3 text-[11px] uppercase tracking-[0.12em] text-warning">Only {stock} left in this option</p>
            ) : null}
            {soldOut ? (
              <p className="mt-3 text-[11px] uppercase tracking-[0.12em] text-stone">
                This option is currently unavailable — message us and we will let you know when it returns.
              </p>
            ) : null}

            <div className="mt-7 grid grid-cols-3 gap-3 border-y border-line py-5 text-center">
              <div>
                <Truck className="mx-auto h-4 w-4 text-gold" />
                <p className="mt-2 text-[9px] uppercase tracking-[0.12em] text-stone">
                  Free over {formatMoney(Number(settings.free_shipping_threshold ?? 100), settings.currency_symbol ?? "$")}
                </p>
              </div>
              <div>
                <ShieldCheck className="mx-auto h-4 w-4 text-gold" />
                <p className="mt-2 text-[9px] uppercase tracking-[0.12em] text-stone">Secure checkout</p>
              </div>
              <div>
                <RotateCcw className="mx-auto h-4 w-4 text-gold" />
                <p className="mt-2 text-[9px] uppercase tracking-[0.12em] text-stone">14-day returns</p>
              </div>
            </div>

            <div className="mt-7">
              <Tabs defaultValue="description">
                <TabsList>
                  <TabsTrigger value="description">Description</TabsTrigger>
                  <TabsTrigger value="details">Details</TabsTrigger>
                  <TabsTrigger value="care">Care</TabsTrigger>
                  <TabsTrigger value="reviews">Reviews ({approvedReviews.length})</TabsTrigger>
                </TabsList>

                <TabsContent value="description">
                  <div className="prose-luxe max-w-xl">
                    <p>{product.description}</p>
                  </div>
                </TabsContent>

                <TabsContent value="details">
                  <dl className="grid max-w-md grid-cols-1 gap-2 text-[13px]">
                    {product.brand ? (
                      <div className="flex justify-between gap-6 border-b border-line/70 py-2">
                        <dt className="text-stone">House</dt>
                        <dd>{product.brand.name}</dd>
                      </div>
                    ) : null}
                    {product.material ? (
                      <div className="flex justify-between gap-6 border-b border-line/70 py-2">
                        <dt className="text-stone">Fabric</dt>
                        <dd className="text-right">{product.material}</dd>
                      </div>
                    ) : null}
                    {product.style ? (
                      <div className="flex justify-between gap-6 border-b border-line/70 py-2">
                        <dt className="text-stone">Style</dt>
                        <dd className="text-right">{product.style}</dd>
                      </div>
                    ) : null}
                    {Object.entries(product.specifications ?? {}).map(([key, value]) => (
                      <div key={key} className="flex justify-between gap-6 border-b border-line/70 py-2">
                        <dt className="text-stone">{key}</dt>
                        <dd className="text-right">{value}</dd>
                      </div>
                    ))}
                  </dl>
                </TabsContent>

                <TabsContent value="care">
                  <p className="max-w-md text-[13px] leading-relaxed text-charcoal/85">
                    {product.care_instructions ??
                      "Hand wash cold with a gentle detergent. Press between towels and lay flat to dry."}
                  </p>
                  <Link href="/pages/care-guide" className="mt-4 inline-block text-[10px] uppercase tracking-[0.16em] underline underline-offset-4">
                    Read the full care guide
                  </Link>
                </TabsContent>

                <TabsContent value="reviews">
                  <div className="space-y-5">
                    {approvedReviews.length === 0 ? (
                      <p className="text-[13px] text-stone">No reviews yet. Be the first to share your thoughts.</p>
                    ) : (
                      approvedReviews.map((review) => (
                        <div key={review.id} className="border-b border-line/70 pb-5">
                          <div className="flex items-center justify-between">
                            <p className="text-[12px] uppercase tracking-[0.1em]">{review.name}</p>
                            <Stars value={review.rating} />
                          </div>
                          {review.comment ? (
                            <p className="mt-2 text-[13px] leading-relaxed text-charcoal/85">{review.comment}</p>
                          ) : null}
                        </div>
                      ))
                    )}
                  </div>

                  <form
                    onSubmit={(event: FormEvent) => {
                      event.preventDefault();
                      submitReview.mutate();
                    }}
                    className="mt-7 max-w-md border border-line p-5"
                  >
                    <p className="mb-3 font-serif text-lg">Write a review</p>
                    <div className="mb-3 flex items-center gap-1">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setReviewForm((current) => ({ ...current, rating: star }))}
                          aria-label={`${star} stars`}
                        >
                          <Star
                            className={cn(
                              "h-4 w-4",
                              star <= reviewForm.rating ? "fill-gold text-gold" : "text-line",
                            )}
                          />
                        </button>
                      ))}
                    </div>
                    <Input
                      required
                      placeholder="Your name"
                      value={reviewForm.name}
                      onChange={(event) => setReviewForm((current) => ({ ...current, name: event.target.value }))}
                      className="mb-2.5"
                    />
                    <Textarea
                      placeholder="How does it feel? How does it fit?"
                      value={reviewForm.comment}
                      onChange={(event) => setReviewForm((current) => ({ ...current, comment: event.target.value }))}
                      className="min-h-24"
                    />
                    <Button type="submit" size="sm" className="mt-3" loading={submitReview.isPending}>
                      Submit review
                    </Button>
                  </form>
                </TabsContent>
              </Tabs>
            </div>
          </div>
        </div>

        {related.length > 0 ? (
          <section className="mt-20 border-t border-line pt-14">
            <div className="mb-8 flex items-end justify-between">
              <h2 className="font-serif text-3xl">You may also love</h2>
              <Link href="/shop" className="text-[10px] uppercase tracking-[0.18em] text-stone hover:text-ink">
                View all
              </Link>
            </div>
            <ProductGrid products={related} className="lg:grid-cols-4" />
          </section>
        ) : null}
      </div>

      <Dialog open={sizeGuideOpen} onOpenChange={setSizeGuideOpen}>
        <DialogContent className="max-w-md">
          <DialogTitle>Size guide</DialogTitle>
          <p className="mt-3 whitespace-pre-line text-[13px] leading-relaxed text-stone">
            {product.size_guide ?? "Fits true to size. If between sizes, take the larger."}
          </p>
        </DialogContent>
      </Dialog>
    </>
  );
}

export function ProductDetailSkeleton() {
  return <Skeleton className="container-luxe my-10 h-96" />;
}

"use client";

import { useState, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Minus, Plus, Tag, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { useCart, useSettings } from "@/components/providers";
import { formatMoney } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/form";
import { EmptyState, Skeleton } from "@/components/ui/misc";
import { Breadcrumbs } from "./page-intro";
import { useLocale } from "@/lib/i18n/locale-provider";

export function CartView() {
  const settings = useSettings();
  const { l } = useLocale();
  const { cart, loading, updateItem, removeItem, applyCoupon } = useCart();
  const [coupon, setCoupon] = useState("");
  const [couponBusy, setCouponBusy] = useState(false);
  const [busyItem, setBusyItem] = useState<number | null>(null);

  const symbol = settings.currency_symbol ?? "ل.س";
  const items = cart?.items ?? [];
  const subtotal = cart?.subtotal ?? 0;
  const threshold = cart?.free_shipping_threshold ?? Number(settings.free_shipping_threshold ?? 100);
  const remaining = Math.max(0, threshold - subtotal);
  const progress = Math.min(100, threshold > 0 ? (subtotal / threshold) * 100 : 100);

  async function handleCoupon(event: FormEvent) {
    event.preventDefault();
    if (!coupon.trim()) return;
    setCouponBusy(true);
    try {
      await applyCoupon(coupon.trim());
      toast.success("Code applied.");
      setCoupon("");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "This code is not valid.");
    } finally {
      setCouponBusy(false);
    }
  }

  async function changeQuantity(itemId: number, quantity: number) {
    setBusyItem(itemId);
    try {
      await updateItem(itemId, quantity);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not update your bag.");
    } finally {
      setBusyItem(null);
    }
  }

  async function remove(itemId: number) {
    setBusyItem(itemId);
    try {
      await removeItem(itemId);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not remove this piece.");
    } finally {
      setBusyItem(null);
    }
  }

  return (
    <>
      <div className="border-b border-line bg-ivory">
        <div className="container-luxe py-4">
          <Breadcrumbs items={[{ label: "Shopping bag" }]} />
        </div>
      </div>

      <div className="container-luxe py-10 md:py-14">
        <h1 className="font-serif text-4xl">{l("Your bag")}</h1>

        {loading ? (
          <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_360px]">
            <div className="space-y-4">
              {Array.from({ length: 2 }).map((_, index) => (
                <Skeleton key={index} className="h-32 w-full" />
              ))}
            </div>
            <Skeleton className="h-72" />
          </div>
        ) : items.length === 0 ? (
          <EmptyState
            title="Your bag is empty."
            description="The pieces you choose will live here. Start with the new arrivals."
            action={
              <Button asChild variant="outline">
                <Link href="/shop">{l("Discover the collection")}</Link>
              </Button>
            }
          />
        ) : (
          <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_360px] lg:gap-14">
            <div>
              <div className="hidden grid-cols-[1fr_auto_auto] gap-6 border-b border-line pb-3 text-[10px] uppercase tracking-[0.16em] text-stone sm:grid">
                <span>{l("Piece")}</span>
                <span>{l("Quantity")}</span>
                <span className="text-right">{l("Total")}</span>
              </div>

              <ul className="divide-y divide-line">
                {items.map((item) => (
                  <li key={item.id} className="grid gap-4 py-5 sm:grid-cols-[1fr_auto_auto] sm:items-center sm:gap-6">
                    <div className="flex gap-4">
                      <Link href={`/products/${item.slug}`} className="relative h-28 w-20 shrink-0 overflow-hidden bg-sand">
                        {item.image ? (
                          <Image src={item.image} alt={item.name} fill sizes="80px" className="object-cover" />
                        ) : null}
                      </Link>
                      <div className="min-w-0">
                        <Link href={`/products/${item.slug}`} className="font-serif text-[17px] leading-snug hover:text-gold">
                          {item.name}
                        </Link>
                        {item.variant ? <p className="mt-1 text-[11px] uppercase tracking-[0.12em] text-stone">{item.variant}</p> : null}
                        <p className="mt-1 text-[12px] text-charcoal">{[formatMoney(item.unit_price, symbol)]}</p>
                        {item.stock > 0 && item.stock <= 5 ? (
                          <p className="mt-1 text-[10px] uppercase tracking-[0.1em] text-warning">Only {item.stock} left</p>
                        ) : null}
                        <button
                          type="button"
                          onClick={() => void remove(item.id)}
                          disabled={busyItem === item.id}
                          className="mt-2 inline-flex items-center gap-1 text-[10px] uppercase tracking-[0.12em] text-stone transition-colors hover:text-danger"
                        >
                          <Trash2 className="h-3 w-3" /> {l("Remove")}
                        </button>
                      </div>
                    </div>

                    <div className="flex h-9 w-fit items-center border border-line">
                      <button
                        type="button"
                        onClick={() => void changeQuantity(item.id, Math.max(1, item.quantity - 1))}
                        disabled={busyItem === item.id || item.quantity <= 1}
                        className="flex h-full w-8 items-center justify-center text-stone hover:text-ink disabled:opacity-30"
                        aria-label="Decrease quantity"
                      >
                        <Minus className="h-3 w-3" />
                      </button>
                      <span className="w-7 text-center text-xs">{item.quantity}</span>
                      <button
                        type="button"
                        onClick={() => void changeQuantity(item.id, Math.min(item.stock || 20, item.quantity + 1))}
                        disabled={busyItem === item.id || item.quantity >= (item.stock || 20)}
                        className="flex h-full w-8 items-center justify-center text-stone hover:text-ink disabled:opacity-30"
                        aria-label="Increase quantity"
                      >
                        <Plus className="h-3 w-3" />
                      </button>
                    </div>

                    <p className="text-right text-sm">{formatMoney(item.line_total, symbol)}</p>
                  </li>
                ))}
              </ul>

              <div className="mt-6 flex items-center justify-between">
                <Link href="/shop" className="text-[10px] uppercase tracking-[0.16em] text-stone underline underline-offset-4 hover:text-ink">
                  {l("Continue shopping")}
                </Link>
              </div>
            </div>

            <aside className="lg:sticky lg:top-28 lg:self-start">
              <div className="border border-line bg-ivory p-6">
                <h2 className="font-serif text-xl">{l("Order summary")}</h2>

                <div className="mt-4 h-0.5 w-full bg-line">
                  <div className="h-full bg-champagne transition-all duration-500" style={{ width: `${progress}%` }} />
                </div>
                <p className="mt-2 text-[11px] text-stone">
                  {remaining > 0
                    ? `You are ${formatMoney(remaining, symbol)} away from complimentary delivery.`
                    : "Complimentary delivery unlocked."}
                </p>

                <div className="mt-5 space-y-2.5 border-t border-line pt-5 text-[13px]">
                  <div className="flex justify-between">
                    <span className="text-stone">{l("Subtotal")}</span>
                    <span>{formatMoney(subtotal, symbol)}</span>
                  </div>
                  {cart?.discount ? (
                    <div className="flex justify-between text-rose">
                      <span>Discount {cart.coupon ? `(${cart.coupon.code})` : ""}</span>
                      <span>−{formatMoney(cart.discount, symbol)}</span>
                    </div>
                  ) : null}
                  <div className="flex justify-between">
                    <span className="text-stone">{l("Delivery")}</span>
                    <span>{cart?.shipping_fee ? formatMoney(cart.shipping_fee, symbol) : "Complimentary"}</span>
                  </div>
                  {cart?.tax ? (
                    <div className="flex justify-between">
                      <span className="text-stone">{l("Tax")}</span>
                      <span>{formatMoney(cart.tax, symbol)}</span>
                    </div>
                  ) : null}
                  <div className="flex justify-between border-t border-line pt-3 text-base">
                    <span>{l("Total")}</span>
                    <span>{formatMoney(cart?.total ?? 0, symbol)}</span>
                  </div>
                </div>

                <div className="mt-5 border-t border-line pt-5">
                  {cart?.coupon ? (
                    <div className="flex items-center justify-between border border-champagne/50 bg-champagne/10 px-3 py-2">
                      <span className="flex items-center gap-2 text-[11px] uppercase tracking-[0.12em] text-gold">
                        <Tag className="h-3.5 w-3.5" /> {cart.coupon.code}
                      </span>
                      <button
                        type="button"
                        onClick={() => void applyCoupon(null).catch(() => toast.error("Could not remove the code."))}
                        aria-label="Remove coupon"
                      >
                        <X className="h-3.5 w-3.5 text-stone hover:text-ink" />
                      </button>
                    </div>
                  ) : (
                    <form onSubmit={handleCoupon} className="flex items-center gap-2">
                      <Input
                        value={coupon}
                        onChange={(event) => setCoupon(event.target.value.toUpperCase())}
                        placeholder={l("Promo code")}
                        className="h-10 text-xs"
                      />
                      <Button type="submit" variant="outline" size="sm" loading={couponBusy} className="h-10 shrink-0">
                        {l("Apply")}
                      </Button>
                    </form>
                  )}
                  <p className="mt-2 text-[10px] text-stone">Enter an available promotion code.</p>
                </div>

                <Button asChild size="lg" className="mt-5 w-full">
                  <Link href="/checkout">
                    {l("Checkout")} <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>

                <p className="mt-3 text-center text-[10px] uppercase tracking-[0.12em] text-stone">
                  Cash on delivery · Bank transfer · Syrian pounds
                </p>
              </div>
            </aside>
          </div>
        )}
      </div>
    </>
  );
}

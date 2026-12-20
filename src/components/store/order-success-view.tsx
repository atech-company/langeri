"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Check, Mail, MapPin, Package, Truck } from "lucide-react";
import { LAST_ORDER_KEY } from "@/lib/api";
import { useSettings } from "@/components/providers";
import type { Order } from "@/lib/types";
import { formatDate, formatMoney } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/misc";

interface OrderSnapshot {
  order: Order;
  payment: { method: string; instructions?: string | null };
}

const paymentLabels: Record<string, string> = {
  cod: "Cash on delivery",
  manual: "Bank transfer / in store",
  online: "Card payment",
};

export function OrderSuccessView() {
  const settings = useSettings();
  const [snapshot, setSnapshot] = useState<OrderSnapshot | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const raw = window.sessionStorage.getItem(LAST_ORDER_KEY);
      if (raw) setSnapshot(JSON.parse(raw) as OrderSnapshot);
    } catch {
      setSnapshot(null);
    } finally {
      setReady(true);
    }
  }, []);

  if (!ready) {
    return (
      <div className="container-luxe py-16">
        <div className="mx-auto max-w-2xl space-y-4">
          <Skeleton className="mx-auto h-16 w-16 rounded-full" />
          <Skeleton className="mx-auto h-9 w-64" />
          <Skeleton className="mx-auto h-4 w-80" />
          <Skeleton className="mt-8 h-80 w-full" />
        </div>
      </div>
    );
  }

  if (!snapshot) {
    return (
      <div className="container-luxe py-20 text-center">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-champagne text-gold">
          <Package className="h-6 w-6" strokeWidth={1.4} />
        </span>
        <h1 className="mt-6 font-serif text-3xl text-ink">There is no recent order here.</h1>
        <p className="mx-auto mt-3 max-w-md text-[13px] leading-relaxed text-stone">
          If you just placed an order in another browser, use your order number and email to follow it instead.
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Button asChild variant="outline">
            <Link href="/track">Track an order</Link>
          </Button>
          <Button asChild>
            <Link href="/shop">Continue shopping</Link>
          </Button>
        </div>
      </div>
    );
  }

  const { order, payment } = snapshot;
  const symbol = order.currency === settings.currency ? settings.currency_symbol ?? "ل.س" : order.currency;
  const shipping = order.addresses?.find((address) => address.type === "shipping") ?? order.addresses?.[0];
  const firstName = order.customer_name.split(" ")[0];
  const instructions = payment?.instructions ?? settings.payment_instructions;

  return (
    <div className="bg-ivory">
      <div className="container-luxe py-14 md:py-20">
        <div className="mx-auto max-w-3xl text-center">
          <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-champagne/25 text-gold ring-1 ring-champagne/40">
            <Check className="h-7 w-7" strokeWidth={1.5} />
          </span>
          <p className="eyebrow mt-6">Order confirmed</p>
          <h1 className="mt-3 font-serif text-4xl leading-tight text-ink sm:text-5xl">
            Thank you, {firstName}.
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-[13px] leading-relaxed text-stone">
            We have received your order and will confirm it shortly by phone or email. Your pieces are being
            prepared with care.
          </p>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-[11px] uppercase tracking-[0.14em] text-stone">
            <span className="text-ink">Order {order.order_number}</span>
            <span>{formatDate(order.placed_at ?? order.created_at)}</span>
            <StatusBadge status={order.status} />
          </div>
        </div>

        <div className="mx-auto mt-12 grid max-w-5xl gap-6 lg:grid-cols-[1.25fr_1fr]">
          <div className="border border-line bg-cream">
            <div className="flex items-center justify-between border-b border-line px-5 py-4">
              <h2 className="font-serif text-lg text-ink">Your pieces</h2>
              <span className="text-[10px] uppercase tracking-[0.14em] text-stone">
                {order.items?.length ?? 0} {order.items?.length === 1 ? "item" : "items"}
              </span>
            </div>
            <ul className="divide-y divide-line px-5">
              {(order.items ?? []).map((item) => (
                <li key={item.id} className="flex gap-4 py-4">
                  <div className="relative h-24 w-16 shrink-0 overflow-hidden bg-sand">
                    {item.image ? (
                      <Image src={item.image} alt={item.product_name} fill sizes="64px" className="object-cover" />
                    ) : null}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-serif text-[16px] leading-snug text-ink">{item.product_name}</p>
                    {item.variant_label ? (
                      <p className="mt-0.5 text-[10px] uppercase tracking-[0.12em] text-stone">{item.variant_label}</p>
                    ) : null}
                    <p className="mt-1 text-[11px] text-stone">Qty {item.quantity}</p>
                  </div>
                  <p className="text-[13px] text-ink">{formatMoney(item.total, symbol)}</p>
                </li>
              ))}
            </ul>
            <div className="space-y-2 border-t border-line px-5 py-4 text-[13px]">
              <div className="flex justify-between">
                <span className="text-stone">Subtotal</span>
                <span>{formatMoney(order.subtotal, symbol)}</span>
              </div>
              {Number(order.discount) > 0 ? (
                <div className="flex justify-between text-rose">
                  <span>Discount</span>
                  <span>−{formatMoney(order.discount, symbol)}</span>
                </div>
              ) : null}
              <div className="flex justify-between">
                <span className="text-stone">Delivery</span>
                <span>{Number(order.shipping_fee) > 0 ? formatMoney(order.shipping_fee, symbol) : "Complimentary"}</span>
              </div>
              {Number(order.tax) > 0 ? (
                <div className="flex justify-between">
                  <span className="text-stone">Tax</span>
                  <span>{formatMoney(order.tax, symbol)}</span>
                </div>
              ) : null}
              <div className="flex justify-between border-t border-line pt-2 text-base text-ink">
                <span>Total</span>
                <span>{formatMoney(order.total, symbol)}</span>
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <div className="border border-line bg-cream p-5">
              <h2 className="flex items-center gap-2 font-serif text-lg text-ink">
                <Truck className="h-4 w-4 text-gold" strokeWidth={1.5} /> Delivery
              </h2>
              {shipping ? (
                <address className="mt-3 space-y-0.5 text-[13px] not-italic leading-relaxed text-charcoal">
                  <p className="text-ink">{shipping.full_name}</p>
                  <p>{shipping.line1}</p>
                  {shipping.line2 ? <p>{shipping.line2}</p> : null}
                  <p>
                    {[shipping.area, shipping.city].filter(Boolean).join(", ")}
                  </p>
                  <p>{shipping.country ?? "Syria"}</p>
                  <p className="pt-1 text-stone">{shipping.phone}</p>
                  {shipping.instructions ? <p className="pt-1 text-[12px] text-stone">{shipping.instructions}</p> : null}
                </address>
              ) : (
                <p className="mt-2 text-[13px] text-stone">Delivery details are on your confirmation email.</p>
              )}
              <p className="mt-4 flex items-start gap-2 border-t border-line pt-3 text-[12px] leading-relaxed text-stone">
                <Mail className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gold" />
                A confirmation was sent to {order.email}.
              </p>
            </div>

            <div className="border border-line bg-cream p-5">
              <h2 className="flex items-center gap-2 font-serif text-lg text-ink">
                <MapPin className="h-4 w-4 text-gold" strokeWidth={1.5} /> Payment
              </h2>
              <p className="mt-3 text-[13px] text-charcoal">
                {paymentLabels[order.payment_method] ?? order.payment_method} · {formatMoney(order.total, symbol)}
              </p>
              <div className="mt-2">
                <StatusBadge status={order.payment_status} />
              </div>
              {instructions ? (
                <p className="mt-3 whitespace-pre-line border-t border-line pt-3 text-[12px] leading-relaxed text-stone">
                  {instructions}
                </p>
              ) : null}
            </div>

            <div className="flex flex-col gap-3">
              <Button asChild>
                <Link href="/shop">Continue shopping</Link>
              </Button>
              <Button asChild variant="outline">
                <Link href="/track">Track this order</Link>
              </Button>
              <p className="text-center text-[11px] leading-relaxed text-stone">
                Questions? Write to{" "}
                <a href={`mailto:${settings.email ?? "info@lingeriequeen.com"}`} className="underline underline-offset-4">
                  {settings.email ?? "info@lingeriequeen.com"}
                </a>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

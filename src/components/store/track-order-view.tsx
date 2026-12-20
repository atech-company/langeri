"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { useMutation } from "@tanstack/react-query";
import { Check, PackageSearch, RotateCcw, Truck } from "lucide-react";
import { toast } from "sonner";
import { useAuth, useSettings } from "@/components/providers";
import { LAST_ORDER_KEY, store } from "@/lib/api";
import type { Order } from "@/lib/types";
import { cn, formatDate, formatMoney, orderStatusLabel } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/form";
import { StatusBadge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/misc";
import { PageIntro } from "./page-intro";

const steps = [
  { key: "pending", title: "Order received", copy: "We have your order." },
  { key: "confirmed", title: "Confirmed", copy: "Our team has approved it." },
  { key: "processing", title: "Preparing", copy: "Your pieces are being wrapped." },
  { key: "shipped", title: "On its way", copy: "Handed to our delivery partner." },
  { key: "delivered", title: "Delivered", copy: "Enjoy your Lingerie Queen pieces." },
];

export function TrackOrderView() {
  const settings = useSettings();
  const { user } = useAuth();
  const [form, setForm] = useState({ order_number: "", email: "" });
  const [order, setOrder] = useState<Order | null>(null);
  const prefilled = useRef(false);

  useEffect(() => {
    if (prefilled.current) return;
    prefilled.current = true;

    let orderNumber = "";
    try {
      const raw = window.sessionStorage.getItem(LAST_ORDER_KEY);
      if (raw) {
        const snapshot = JSON.parse(raw) as { order?: Order };
        orderNumber = snapshot.order?.order_number ?? "";
      }
    } catch {
      orderNumber = "";
    }

    setForm((current) => ({
      order_number: current.order_number || orderNumber,
      email: current.email || user?.email || "",
    }));
  }, [prefilled, user]);

  const lookup = useMutation({
    mutationFn: async () => (await store.post<Order>("/orders/track", form)).data,
    onSuccess: (data) => {
      setOrder(data);
      toast.success(`Order ${data.order_number} found.`);
    },
    onError: (error: Error) => {
      setOrder(null);
      toast.error(error.message);
    },
  });

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!form.order_number.trim() || !form.email.trim()) return;
    lookup.mutate();
  }

  const currentIndex = order ? steps.findIndex((step) => step.key === order.status) : -1;
  const isCancelled = order ? ["cancelled", "returned"].includes(order.status) : false;
  const symbol = order && order.currency !== settings.currency ? order.currency : settings.currency_symbol ?? "ل.س";

  return (
    <>
      <PageIntro
        eyebrow="Client care"
        title="Track your order"
        description="Enter the order number from your confirmation and the email used at checkout. We will show you exactly where your pieces are."
        breadcrumbs={[{ label: "Track order" }]}
      />

      <div className="container-luxe py-10 md:py-14">
        <div className="grid gap-10 lg:grid-cols-[380px_1fr] lg:gap-14">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <form onSubmit={submit} className="border border-line bg-ivory p-6">
              <h2 className="font-serif text-2xl text-ink">Order details</h2>
              <p className="mt-2 text-[12px] leading-relaxed text-stone">
                Your order number looks like <span className="text-charcoal">MS-261113-A1B2</span>.
              </p>
              <div className="mt-5 space-y-4">
                <Field label="Order number" htmlFor="order_number">
                  <Input
                    id="order_number"
                    value={form.order_number}
                    onChange={(event) =>
                      setForm((current) => ({ ...current, order_number: event.target.value.toUpperCase() }))
                    }
                    placeholder="MS-261113-A1B2"
                    required
                  />
                </Field>
                <Field label="Email" htmlFor="track_email">
                  <Input
                    id="track_email"
                    type="email"
                    value={form.email}
                    onChange={(event) => setForm((current) => ({ ...current, email: event.target.value }))}
                    autoComplete="email"
                    required
                  />
                </Field>
              </div>
              <Button type="submit" className="mt-5 w-full" loading={lookup.isPending}>
                Find my order
              </Button>
              {order ? (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="mt-2 w-full"
                  onClick={() => {
                    setOrder(null);
                    setForm((current) => ({ ...current, order_number: "" }));
                  }}
                >
                  <RotateCcw className="h-3.5 w-3.5" /> Look up another order
                </Button>
              ) : null}
            </form>

            <div className="mt-6 border border-line bg-cream p-5 text-[12px] leading-relaxed text-stone">
              <p className="flex items-center gap-2 text-[11px] uppercase tracking-[0.14em] text-charcoal">
                <Truck className="h-4 w-4 text-gold" strokeWidth={1.5} /> Delivery
              </p>
              <p className="mt-2">
                Orders are delivered across Syria within 2–4 working days. Cash on delivery is available for most
                addresses.
              </p>
              {settings.phone ? (
                <p className="mt-3">
                  Need help? Call{" "}
                  <a href={`tel:${settings.phone}`} className="text-ink underline underline-offset-4">
                    {settings.phone}
                  </a>
                </p>
              ) : null}
            </div>
          </div>

          <div>
            {lookup.isPending ? (
              <div className="space-y-4">
                <Skeleton className="h-28 w-full" />
                <Skeleton className="h-56 w-full" />
              </div>
            ) : !order ? (
              <div className="flex min-h-[420px] flex-col items-center justify-center border border-dashed border-line bg-cream/60 px-8 text-center">
                <span className="flex h-14 w-14 items-center justify-center rounded-full border border-champagne text-gold">
                  <PackageSearch className="h-6 w-6" strokeWidth={1.4} />
                </span>
                <h2 className="mt-5 font-serif text-2xl text-ink">Your order journey appears here.</h2>
                <p className="mt-2 max-w-sm text-[13px] leading-relaxed text-stone">
                  Once we find your order, you will see its status, contents and delivery address. Signed-in customers
                  can also follow orders from the account area.
                </p>
                <Link
                  href="/account/orders"
                  className="mt-5 text-[10px] uppercase tracking-[0.16em] underline underline-offset-4 text-stone hover:text-ink"
                >
                  Go to my orders
                </Link>
              </div>
            ) : (
              <div className="space-y-6">
                <div className="border border-line bg-ivory">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-6 py-5">
                    <div>
                      <p className="eyebrow">Order</p>
                      <h2 className="mt-1 font-serif text-2xl text-ink">{order.order_number}</h2>
                      <p className="mt-1 text-[12px] text-stone">
                        Placed {formatDate(order.placed_at ?? order.created_at)} · {order.customer_name}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <StatusBadge status={order.status} />
                      <StatusBadge status={order.payment_status} />
                    </div>
                  </div>

                  {isCancelled ? (
                    <div className="px-6 py-6">
                      <p className="font-serif text-xl text-ink">
                        This order is {orderStatusLabel(order.status).toLowerCase()}.
                      </p>
                      <p className="mt-2 text-[13px] leading-relaxed text-stone">
                        If this was not expected, contact us and we will help you find a replacement or arrange a new
                        order.
                      </p>
                    </div>
                  ) : (
                    <ol className="space-y-0 px-6 py-6">
                      {steps.map((step, index) => {
                        const complete = index <= currentIndex;
                        const active = index === currentIndex;
                        return (
                          <li key={step.key} className="relative flex gap-4 pb-7 last:pb-0">
                            {index < steps.length - 1 ? (
                              <span
                                className={cn(
                                  "absolute left-[11px] top-6 h-full w-px",
                                  complete && index < currentIndex ? "bg-champagne" : "bg-line",
                                )}
                              />
                            ) : null}
                            <span
                              className={cn(
                                "relative z-10 mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border",
                                complete
                                  ? "border-champagne bg-champagne/20 text-gold"
                                  : "border-line bg-cream text-stone",
                                active && "ring-4 ring-champagne/15",
                              )}
                            >
                              {complete ? <Check className="h-3 w-3" /> : <span className="h-1.5 w-1.5 rounded-full bg-current" />}
                            </span>
                            <div>
                              <p className={cn("text-[13px] font-medium", complete ? "text-ink" : "text-stone")}>
                                {step.title}
                              </p>
                              <p className="mt-0.5 text-[12px] text-stone">{step.copy}</p>
                            </div>
                          </li>
                        );
                      })}
                    </ol>
                  )}
                </div>

                <div className="border border-line bg-cream">
                  <div className="border-b border-line px-6 py-4">
                    <h3 className="font-serif text-lg text-ink">Pieces</h3>
                  </div>
                  <ul className="divide-y divide-line px-6">
                    {(order.items ?? []).map((item) => (
                      <li key={item.id} className="flex gap-4 py-4">
                        <div className="relative h-20 w-14 shrink-0 overflow-hidden bg-sand">
                          {item.image ? (
                            <Image src={item.image} alt={item.product_name} fill sizes="56px" className="object-cover" />
                          ) : null}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="font-serif text-[15px] leading-snug text-ink">{item.product_name}</p>
                          {item.variant_label ? (
                            <p className="mt-0.5 text-[10px] uppercase tracking-[0.12em] text-stone">
                              {item.variant_label}
                            </p>
                          ) : null}
                          <p className="mt-1 text-[11px] text-stone">Qty {item.quantity}</p>
                        </div>
                        <p className="text-[13px] text-ink">{formatMoney(item.total, symbol)}</p>
                      </li>
                    ))}
                  </ul>
                  <div className="flex justify-between border-t border-line px-6 py-4 text-sm">
                    <span className="text-stone">Order total</span>
                    <span className="text-ink">{formatMoney(order.total, symbol)}</span>
                  </div>
                </div>

                {order.addresses?.length ? (
                  <div className="border border-line bg-cream p-6">
                    <h3 className="font-serif text-lg text-ink">Delivering to</h3>
                    {order.addresses
                      .filter((address) => address.type === "shipping")
                      .map((address) => (
                        <address key={address.id} className="mt-2 space-y-0.5 text-[13px] not-italic leading-relaxed text-charcoal">
                          <p className="text-ink">{address.full_name}</p>
                          <p>{address.line1}</p>
                          {address.line2 ? <p>{address.line2}</p> : null}
                          <p>{[address.area, address.city].filter(Boolean).join(", ")}</p>
                          <p>{address.country ?? "Syria"}</p>
                          <p className="text-stone">{address.phone}</p>
                        </address>
                      ))}
                  </div>
                ) : null}
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}

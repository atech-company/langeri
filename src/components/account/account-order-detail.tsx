"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, ArrowUpRight, Mail, MapPin, Package } from "lucide-react";
import { toast } from "sonner";
import { useAuth, useSettings } from "@/components/providers";
import { useOrder } from "@/lib/hooks";
import { store } from "@/lib/api";
import type { Order } from "@/lib/types";
import { formatDate, formatDateTime, formatMoney } from "@/lib/utils";
import { StatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/dialog";
import { ErrorState, Skeleton } from "@/components/ui/misc";
import { OrderTimeline } from "./order-timeline";

const paymentLabels: Record<string, string> = {
  cod: "Cash on delivery",
  manual: "Bank transfer / in store",
  online: "Card payment",
};

export function AccountOrderDetail({ orderNumber }: { orderNumber: string }) {
  const settings = useSettings();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const orderQuery = useOrder(orderNumber, Boolean(user));
  const [confirmCancel, setConfirmCancel] = useState(false);

  const order = orderQuery.data;
  const symbol = order && order.currency !== settings.currency ? order.currency : settings.currency_symbol ?? "ل.س";

  const cancel = useMutation({
    mutationFn: async () => (await store.post<Order>(`/orders/${orderNumber}/cancel`)).data,
    onSuccess: () => {
      toast.success("Your order has been cancelled.");
      setConfirmCancel(false);
      void queryClient.invalidateQueries({ queryKey: ["orders"] });
      void queryClient.invalidateQueries({ queryKey: ["order", orderNumber] });
    },
    onError: (error: Error) => toast.error(error.message),
  });

  if (orderQuery.isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-40" />
        <Skeleton className="h-28 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (orderQuery.isError || !order) {
    return (
      <div>
        <ErrorState
          message={orderQuery.error instanceof Error ? orderQuery.error.message : "We could not find this order."}
          onRetry={() => void orderQuery.refetch()}
        />
        <div className="mt-4 text-center">
          <Link href="/account/orders" className="link-line text-[10px] uppercase tracking-[0.16em]">
            Back to orders
          </Link>
        </div>
      </div>
    );
  }

  const shipping = order.addresses?.find((address) => address.type === "shipping") ?? order.addresses?.[0];
  const canCancel = ["pending", "confirmed"].includes(order.status);

  return (
    <div>
      <Link
        href="/account/orders"
        className="inline-flex items-center gap-1.5 text-[10px] uppercase tracking-[0.16em] text-stone transition-colors hover:text-ink"
      >
        <ArrowLeft className="h-3 w-3" /> All orders
      </Link>

      <div className="mt-4 flex flex-wrap items-start justify-between gap-4 border border-line bg-ivory px-6 py-5">
        <div>
          <h2 className="font-serif text-3xl leading-none text-ink">{order.order_number}</h2>
          <p className="mt-2 text-[11px] uppercase tracking-[0.14em] text-stone">
            Placed {formatDateTime(order.placed_at ?? order.created_at)}
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <StatusBadge status={order.status} />
            <StatusBadge status={order.payment_status} />
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button asChild variant="outline" size="sm">
            <Link href="/track">
              <Package className="h-3.5 w-3.5" /> Track
            </Link>
          </Button>
          {canCancel ? (
            <Button variant="ghost" size="sm" onClick={() => setConfirmCancel(true)}>
              Cancel order
            </Button>
          ) : null}
        </div>
      </div>

      <div className="mt-5 border border-line bg-cream px-5 py-4">
        <OrderTimeline status={order.status} />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <div className="border border-line bg-ivory">
          <div className="flex items-center justify-between border-b border-line px-5 py-4">
            <h3 className="font-serif text-lg text-ink">Pieces</h3>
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
                  {item.sku ? <p className="mt-0.5 text-[10px] text-stone">SKU {item.sku}</p> : null}
                  <p className="mt-1 text-[11px] text-stone">
                    {formatMoney(item.unit_price, symbol)} × {item.quantity}
                  </p>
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
          <div className="border border-line bg-ivory p-5">
            <h3 className="flex items-center gap-2 font-serif text-lg text-ink">
              <MapPin className="h-4 w-4 text-gold" strokeWidth={1.5} /> Delivery address
            </h3>
            {shipping ? (
              <address className="mt-3 space-y-0.5 text-[13px] not-italic leading-relaxed text-charcoal">
                <p className="text-ink">{shipping.full_name}</p>
                <p>{shipping.line1}</p>
                {shipping.line2 ? <p>{shipping.line2}</p> : null}
                <p>{[shipping.area, shipping.city].filter(Boolean).join(", ")}</p>
                <p>{shipping.country ?? "Syria"}</p>
                <p className="pt-1 text-stone">{shipping.phone}</p>
                {shipping.instructions ? <p className="pt-1 text-[12px] text-stone">{shipping.instructions}</p> : null}
              </address>
            ) : (
              <p className="mt-2 text-[13px] text-stone">Shipping details are in your confirmation email.</p>
            )}
          </div>

          <div className="border border-line bg-ivory p-5">
            <h3 className="font-serif text-lg text-ink">Payment</h3>
            <p className="mt-2 text-[13px] text-charcoal">
              {paymentLabels[order.payment_method] ?? order.payment_method}
            </p>
            <div className="mt-2">
              <StatusBadge status={order.payment_status} />
            </div>
            {order.payments?.length ? (
              <p className="mt-3 text-[11px] text-stone">
                {formatMoney(order.payments[0].amount, symbol)} · {order.payments[0].status}
                {order.payments[0].paid_at ? ` · ${formatDate(order.payments[0].paid_at)}` : ""}
              </p>
            ) : null}
          </div>

          <div className="border border-line bg-ivory p-5">
            <h3 className="font-serif text-lg text-ink">Need help?</h3>
            <p className="mt-2 text-[12px] leading-relaxed text-stone">
              Write to us about this order and we will reply within one working day.
            </p>
            <Button asChild variant="outline" size="sm" className="mt-3">
              <a href={`mailto:${settings.email ?? "info@lingeriequeen.com"}?subject=Order ${order.order_number}`}>
                <Mail className="h-3.5 w-3.5" /> Contact us
              </a>
            </Button>
            <Link
              href="/pages/shipping-returns"
              className="mt-3 flex items-center gap-1 text-[10px] uppercase tracking-[0.14em] text-stone hover:text-ink"
            >
              Delivery & returns <ArrowUpRight className="h-3 w-3" />
            </Link>
          </div>
        </div>
      </div>

      <ConfirmDialog
        open={confirmCancel}
        onOpenChange={setConfirmCancel}
        title={`Cancel order ${order.order_number}?`}
        description="Your pieces will be returned to the collection and this cannot be undone. If the order has already shipped, contact us instead."
        confirmLabel="Cancel this order"
        cancelLabel="Keep order"
        loading={cancel.isPending}
        onConfirm={() => cancel.mutate()}
      />
    </div>
  );
}

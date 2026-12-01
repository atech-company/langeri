"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Package, RotateCcw } from "lucide-react";
import { useOrders } from "@/lib/hooks";
import { useSettings } from "@/components/providers";
import { formatDate, formatMoney } from "@/lib/utils";
import { StatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState, ErrorState, Skeleton } from "@/components/ui/misc";
import { Pagination } from "@/components/ui/pagination";

export function AccountOrders() {
  const settings = useSettings();
  const [page, setPage] = useState(1);
  const orders = useOrders(page);

  const list = orders.data?.data ?? [];
  const meta = orders.data?.meta;
  const symbol = settings.currency_symbol ?? "ل.س";

  if (orders.isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-40" />
        {Array.from({ length: 3 }).map((_, index) => (
          <Skeleton key={index} className="h-40 w-full" />
        ))}
      </div>
    );
  }

  if (orders.isError) {
    return <ErrorState message={orders.error.message} onRetry={() => void orders.refetch()} />;
  }

  if (list.length === 0) {
    return (
      <EmptyState
        title="No orders yet."
        description="When you place an order it will appear here with live status updates."
        action={
          <Button asChild variant="outline">
            <Link href="/shop">Discover the collection</Link>
          </Button>
        }
      />
    );
  }

  return (
    <div>
      <div className="flex items-end justify-between">
        <div>
          <h2 className="font-serif text-2xl text-ink">Your orders</h2>
          <p className="mt-1 text-[11px] uppercase tracking-[0.14em] text-stone">
            {meta?.total ?? list.length} {meta?.total === 1 ? "order" : "orders"}
          </p>
        </div>
        <Button asChild variant="ghost" size="sm">
          <Link href="/track">
            <Package className="h-3.5 w-3.5" /> Track by number
          </Link>
        </Button>
      </div>

      <ul className="mt-4 space-y-4">
        {list.map((order) => {
          const thumbnails = (order.items ?? []).slice(0, 4);
          const count = order.items_count ?? order.items?.length ?? 0;
          return (
            <li key={order.id} className="border border-line bg-ivory">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-4">
                <div>
                  <p className="font-serif text-lg leading-none text-ink">{order.order_number}</p>
                  <p className="mt-1.5 text-[11px] text-stone">
                    Placed {formatDate(order.placed_at ?? order.created_at)}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <StatusBadge status={order.status} />
                  <StatusBadge status={order.payment_status} />
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 px-5 py-4">
                <div className="flex items-center gap-2">
                  {thumbnails.map((item) => (
                    <div key={item.id} className="relative h-16 w-12 overflow-hidden bg-sand">
                      {item.image ? (
                        <Image src={item.image} alt={item.product_name} fill sizes="48px" className="object-cover" />
                      ) : null}
                    </div>
                  ))}
                  {count > thumbnails.length ? (
                    <span className="flex h-16 w-12 items-center justify-center bg-sand text-[11px] text-stone">
                      +{count - thumbnails.length}
                    </span>
                  ) : null}
                  <p className="ml-2 text-[11px] text-stone">
                    {count} {count === 1 ? "piece" : "pieces"}
                  </p>
                </div>

                <div className="flex items-center gap-4">
                  <span className="text-[14px] text-ink">{formatMoney(order.total, symbol)}</span>
                  <Button asChild variant="outline" size="sm">
                    <Link href={`/account/orders/${order.order_number}`}>
                      View order <ArrowUpRight className="h-3.5 w-3.5" />
                    </Link>
                  </Button>
                </div>
              </div>
            </li>
          );
        })}
      </ul>

      {meta && meta.last_page > 1 ? (
        <div className="mt-8">
          <Pagination page={meta.current_page} lastPage={meta.last_page} onChange={setPage} />
        </div>
      ) : null}

      <p className="mt-6 flex items-center gap-2 text-[11px] text-stone">
        <RotateCcw className="h-3.5 w-3.5" /> Need to change an order? Contact us within 24 hours of placing it.
      </p>
    </div>
  );
}

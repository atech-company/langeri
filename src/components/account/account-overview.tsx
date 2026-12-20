"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Heart, MapPin, Package } from "lucide-react";
import { useAddresses, useOrders, useWishlist } from "@/lib/hooks";
import { useSettings } from "@/components/providers";
import { formatDate, formatMoney } from "@/lib/utils";
import { StatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState, Skeleton } from "@/components/ui/misc";

export function AccountOverview() {
  const settings = useSettings();
  const orders = useOrders();
  const wishlist = useWishlist();
  const addresses = useAddresses();

  const orderList = orders.data?.data ?? [];
  const recentOrders = orderList.slice(0, 3);
  const savedProducts = (wishlist.data ?? []).slice(0, 3);
  const defaultAddress = addresses.data?.find((address) => address.is_default) ?? addresses.data?.[0];
  const symbol = settings.currency_symbol ?? "ل.س";

  const stats = [
    {
      label: "Orders",
      value: orders.isLoading ? "—" : String(orders.data?.meta?.total ?? orderList.length),
      href: "/account/orders",
      icon: Package,
    },
    {
      label: "Saved pieces",
      value: wishlist.isLoading ? "—" : String(wishlist.data?.length ?? 0),
      href: "/account/wishlist",
      icon: Heart,
    },
    {
      label: "Addresses",
      value: addresses.isLoading ? "—" : String(addresses.data?.length ?? 0),
      href: "/account/addresses",
      icon: MapPin,
    },
  ];

  return (
    <div className="space-y-10">
      <div className="grid gap-3 sm:grid-cols-3">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Link
              key={stat.label}
              href={stat.href}
              className="group flex items-center justify-between border border-line bg-ivory px-5 py-5 transition-colors hover:border-champagne"
            >
              <div>
                <p className="text-[10px] uppercase tracking-[0.16em] text-stone">{stat.label}</p>
                <p className="mt-1 font-serif text-3xl text-ink">{stat.value}</p>
              </div>
              <Icon className="h-5 w-5 text-champagne transition-transform group-hover:-translate-y-0.5" strokeWidth={1.3} />
            </Link>
          );
        })}
      </div>

      <section>
        <div className="flex items-end justify-between">
          <h2 className="font-serif text-2xl text-ink">Recent orders</h2>
          <Link href="/account/orders" className="link-line text-[10px] uppercase tracking-[0.16em]">
            All orders
          </Link>
        </div>

        {orders.isLoading ? (
          <div className="mt-4 space-y-3">
            <Skeleton className="h-20 w-full" />
            <Skeleton className="h-20 w-full" />
          </div>
        ) : recentOrders.length === 0 ? (
          <div className="mt-4 border border-dashed border-line bg-cream/60">
            <EmptyState
              title="No orders yet."
              description="Your first Lingerie Queen piece is waiting to be discovered."
              action={
                <Button asChild variant="outline" size="sm">
                  <Link href="/shop">Discover the collection</Link>
                </Button>
              }
              className="py-12"
            />
          </div>
        ) : (
          <ul className="mt-4 divide-y divide-line border border-line bg-ivory">
            {recentOrders.map((order) => (
              <li key={order.id}>
                <Link
                  href={`/account/orders/${order.order_number}`}
                  className="group flex flex-wrap items-center justify-between gap-4 px-5 py-4 transition-colors hover:bg-cream"
                >
                  <div>
                    <p className="font-serif text-lg leading-none text-ink">{order.order_number}</p>
                    <p className="mt-1.5 text-[11px] text-stone">
                      {formatDate(order.placed_at ?? order.created_at)} · {order.items_count ?? order.items?.length ?? 0}{" "}
                      {((order.items_count ?? order.items?.length) === 1) ? "piece" : "pieces"}
                    </p>
                  </div>
                  <div className="flex items-center gap-4">
                    <StatusBadge status={order.status} />
                    <span className="text-[13px] text-ink">{formatMoney(order.total, symbol)}</span>
                    <ArrowUpRight className="h-4 w-4 text-stone transition-colors group-hover:text-gold" />
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      <div className="grid gap-6 md:grid-cols-2">
        <section className="border border-line bg-ivory p-6">
          <div className="flex items-end justify-between">
            <h2 className="font-serif text-2xl text-ink">Default address</h2>
            <Link href="/account/addresses" className="text-[10px] uppercase tracking-[0.16em] text-stone hover:text-ink">
              Manage
            </Link>
          </div>
          {addresses.isLoading ? (
            <Skeleton className="mt-4 h-24 w-full" />
          ) : defaultAddress ? (
            <address className="mt-4 space-y-0.5 text-[13px] not-italic leading-relaxed text-charcoal">
              <p className="text-ink">
                {defaultAddress.full_name}
                {defaultAddress.label ? <span className="ml-2 text-[10px] uppercase tracking-[0.12em] text-stone">{defaultAddress.label}</span> : null}
              </p>
              <p>{defaultAddress.line1}</p>
              {defaultAddress.line2 ? <p>{defaultAddress.line2}</p> : null}
              <p>{[defaultAddress.area, defaultAddress.city].filter(Boolean).join(", ")}</p>
              <p>{defaultAddress.country ?? "Syria"}</p>
              <p className="pt-1 text-stone">{defaultAddress.phone}</p>
            </address>
          ) : (
            <p className="mt-4 text-[13px] leading-relaxed text-stone">
              No address saved yet. Add one now for a quicker checkout.
            </p>
          )}
        </section>

        <section className="border border-line bg-ivory p-6">
          <div className="flex items-end justify-between">
            <h2 className="font-serif text-2xl text-ink">Saved pieces</h2>
            <Link href="/account/wishlist" className="text-[10px] uppercase tracking-[0.16em] text-stone hover:text-ink">
              View all
            </Link>
          </div>
          {wishlist.isLoading ? (
            <Skeleton className="mt-4 h-24 w-full" />
          ) : savedProducts.length === 0 ? (
            <p className="mt-4 text-[13px] leading-relaxed text-stone">
              Tap the heart on any piece to keep it here for later.
            </p>
          ) : (
            <ul className="mt-4 space-y-3">
              {savedProducts.map((product) => (
                <li key={product.id}>
                  <Link href={`/products/${product.slug}`} className="group flex items-center gap-3">
                    <div className="relative h-16 w-12 shrink-0 overflow-hidden bg-sand">
                      {product.thumbnail_url ? (
                        <Image src={product.thumbnail_url} alt={product.name} fill sizes="48px" className="object-cover" />
                      ) : null}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-serif text-[15px] leading-snug text-ink group-hover:text-gold">
                        {product.name}
                      </p>
                      <p className="mt-0.5 text-[12px] text-stone">
                        {formatMoney(product.effective_price ?? product.price, symbol)}
                      </p>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}

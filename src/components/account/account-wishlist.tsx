"use client";

import Link from "next/link";
import { Heart } from "lucide-react";
import { useWishlist } from "@/lib/hooks";
import { ProductGrid } from "@/components/store/product-card";
import { Button } from "@/components/ui/button";
import { EmptyState, ErrorState, Skeleton } from "@/components/ui/misc";

export function AccountWishlist() {
  const wishlist = useWishlist();
  const products = wishlist.data ?? [];

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="font-serif text-2xl text-ink">Wishlist</h2>
          <p className="mt-1 text-[11px] uppercase tracking-[0.14em] text-stone">
            {wishlist.isLoading ? "Loading" : `${products.length} saved ${products.length === 1 ? "piece" : "pieces"}`}
          </p>
        </div>
        <Button asChild variant="ghost" size="sm">
          <Link href="/shop">Continue browsing</Link>
        </Button>
      </div>

      {wishlist.isLoading ? (
        <div className="mt-5 grid grid-cols-2 gap-4 md:grid-cols-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <Skeleton key={index} className="aspect-[4/5] w-full" />
          ))}
        </div>
      ) : wishlist.isError ? (
        <ErrorState message={wishlist.error.message} onRetry={() => void wishlist.refetch()} />
      ) : products.length === 0 ? (
        <div className="mt-5 border border-dashed border-line bg-cream/60">
          <EmptyState
            title="Nothing saved yet."
            description="Tap the heart on any piece to keep it here for later."
            action={
              <Button asChild variant="outline">
                <Link href="/shop">
                  <Heart className="h-3.5 w-3.5" /> Discover the collection
                </Link>
              </Button>
            }
            className="py-14"
          />
        </div>
      ) : (
        <div className="mt-5">
          <ProductGrid products={products} className="lg:grid-cols-3" />
        </div>
      )}
    </div>
  );
}

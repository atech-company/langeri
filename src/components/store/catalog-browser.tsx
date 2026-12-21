"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { useProducts } from "@/lib/hooks";
import { useSettings } from "@/components/providers";
import { cn } from "@/lib/utils";
import type { Product } from "@/lib/types";
import { CatalogFiltersPanel, type CatalogFilterState } from "./catalog-filters";
import { ProductGrid } from "./product-card";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/form";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Pagination } from "@/components/ui/pagination";
import { EmptyState, ErrorState, Skeleton } from "@/components/ui/misc";
import { useLocale } from "@/lib/i18n/locale-provider";

const sortOptions = [
  { value: "newest", label: "Newest" },
  { value: "popular", label: "Most loved" },
  { value: "price_low", label: "Price: low to high" },
  { value: "price_high", label: "Price: high to low" },
  { value: "name", label: "Alphabetical" },
];

export function CatalogBrowser({
  preset,
  hideCategories = false,
  hideCollections = false,
}: {
  preset?: CatalogFilterState;
  hideCategories?: boolean;
  hideCollections?: boolean;
}) {
  const settings = useSettings();
  const { l } = useLocale();
  const [filters, setFilters] = useState<CatalogFilterState>({
    sort: "newest",
    page: 1,
    ...preset,
  });
  const [searchTerm, setSearchTerm] = useState(preset?.search ?? "");
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  // Pull initial values from the URL once on mount (shop links, header search).
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setFilters((current) => ({
      ...current,
      search: params.get("search") ?? current.search,
      sort: params.get("sort") ?? current.sort,
      category: params.get("category") ?? current.category,
      collection: params.get("collection") ?? current.collection,
      brand: params.get("brand") ?? current.brand,
      sale: params.get("sale") ? "1" : current.sale,
    }));
    if (params.get("search")) setSearchTerm(params.get("search") ?? "");
  }, []);

  const params = useMemo(() => {
    const output: Record<string, unknown> = { per_page: 12, page: filters.page ?? 1 };
    (Object.keys(filters) as (keyof CatalogFilterState)[]).forEach((key) => {
      if (key === "page") return;
      const value = filters[key];
      if (value !== undefined && value !== "") output[key] = value;
    });
    return output;
  }, [filters]);

  const { data: result, isLoading, isFetching, isError, refetch } = useProducts(params);
  const products: Product[] = result?.data ?? [];
  const meta = result?.meta;

  // Keep the address bar shareable.
  useEffect(() => {
    const query = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (key === "page" || value === undefined || value === "") return;
      query.set(key, String(value));
    });
    const suffix = query.toString();
    window.history.replaceState(null, "", suffix ? `${window.location.pathname}?${suffix}` : window.location.pathname);
  }, [filters]);

  function update(patch: Partial<CatalogFilterState>) {
    setFilters((current) => ({ ...current, ...patch, page: 1 }));
  }

  function clear() {
    setFilters({ sort: filters.sort, page: 1, category: preset?.category, collection: preset?.collection });
    setSearchTerm("");
  }

  function submitSearch(event: FormEvent) {
    event.preventDefault();
    update({ search: searchTerm.trim() || undefined });
  }

  const activeChips: { label: string; key: keyof CatalogFilterState }[] = [];
  if (filters.category) activeChips.push({ label: filters.category.replace(/-/g, " "), key: "category" });
  if (filters.collection) activeChips.push({ label: filters.collection.replace(/-/g, " "), key: "collection" });
  if (filters.brand) activeChips.push({ label: filters.brand.replace(/-/g, " "), key: "brand" });
  if (filters.size) activeChips.push({ label: `Size ${filters.size}`, key: "size" });
  if (filters.color) activeChips.push({ label: filters.color, key: "color" });
  if (filters.availability) activeChips.push({ label: "In stock", key: "availability" });
  if (filters.sale) activeChips.push({ label: "On sale", key: "sale" });
  if (filters.min_price || filters.max_price)
    activeChips.push({
      label: `${filters.min_price ?? "0"} – ${filters.max_price ?? "∞"} ${settings.currency_symbol ?? "ل.س"}`,
      key: "min_price",
    });
  if (filters.search) activeChips.push({ label: `“${filters.search}”`, key: "search" });

  return (
    <div className="grid gap-10 lg:grid-cols-[240px_1fr] lg:gap-12">
      <aside className="hidden lg:block">
        <div className="sticky top-28">
          <CatalogFiltersPanel
            filters={filters}
            onChange={update}
            onClear={clear}
            hideCategories={hideCategories}
            hideCollections={hideCollections}
          />
        </div>
      </aside>

      <div>
        <form onSubmit={submitSearch} className="flex items-center gap-3 border-b border-line pb-3">
          <Search className="h-4 w-4 text-stone" />
          <input
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
            placeholder={l("Search this collection")}
            className="h-9 flex-1 bg-transparent text-sm outline-none placeholder:text-stone/60"
          />
          <button type="submit" className="text-[10px] uppercase tracking-[0.18em] text-ink hover:text-gold">
            {l("Search")}
          </button>
        </form>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <p className="text-[11px] uppercase tracking-[0.14em] text-stone">
            {meta ? `${meta.total} ${l(meta.total === 1 ? "piece" : "pieces")}` : l("Loading")}
            {isFetching && !isLoading ? <span className="ml-2 text-stone/60">{l("updating…")}</span> : null}
          </p>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              className="lg:hidden"
              onClick={() => setMobileFiltersOpen(true)}
            >
              <SlidersHorizontal className="h-3.5 w-3.5" /> {l("Filters")}
            </Button>
            <Select
              value={filters.sort ?? "newest"}
              onChange={(event) => setFilters((current) => ({ ...current, sort: event.target.value, page: 1 }))}
              className="h-9 w-auto min-w-40 text-[11px] uppercase tracking-[0.1em]"
              aria-label="Sort products"
            >
              {sortOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {l(option.label)}
                </option>
              ))}
            </Select>
          </div>
        </div>

        {activeChips.length > 0 ? (
          <div className="mt-4 flex flex-wrap gap-2">
            {activeChips.map((chip) => (
              <button
                key={chip.key}
                type="button"
                onClick={() =>
                  setFilters((current) => ({
                    ...current,
                    [chip.key]: undefined,
                    ...(chip.key === "min_price" ? { max_price: undefined } : {}),
                    page: 1,
                  }))
                }
                className="flex items-center gap-1.5 border border-line bg-ivory px-2.5 py-1 text-[10px] uppercase tracking-[0.12em] text-charcoal transition-colors hover:border-ink"
              >
                {chip.label}
                <X className="h-3 w-3" />
              </button>
            ))}
          </div>
        ) : null}

        <div className="mt-8">
          {isError ? (
            <ErrorState message="We could not load these pieces." onRetry={() => void refetch()} />
          ) : isLoading ? (
            <div className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3">
              {Array.from({ length: 9 }).map((_, index) => (
                <div key={index}>
                  <Skeleton className="aspect-[3/4]" />
                  <Skeleton className="mt-3 h-3 w-2/3" />
                  <Skeleton className="mt-2 h-3 w-1/3" />
                </div>
              ))}
            </div>
          ) : products.length === 0 ? (
            <EmptyState
              title="Nothing here — yet."
              description="Try removing a filter or exploring the full collection."
              action={
                <Button variant="outline" size="sm" onClick={clear}>
                  {l("Clear filters")}
                </Button>
              }
            />
          ) : (
            <div className={cn("transition-opacity", isFetching && "opacity-60")}>
              <ProductGrid products={products} priorityCount={3} className="md:grid-cols-3 lg:grid-cols-3" />
            </div>
          )}
        </div>

        {meta && meta.last_page > 1 ? (
          <Pagination
            page={meta.current_page}
            lastPage={meta.last_page}
            onChange={(page) => {
              setFilters((current) => ({ ...current, page }));
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            className="mt-14"
          />
        ) : null}
      </div>

      <Dialog open={mobileFiltersOpen} onOpenChange={setMobileFiltersOpen}>
        <DialogContent className="max-h-[85vh] max-w-md">
          <DialogTitle className="sr-only">{l("Filters")}</DialogTitle>
          <CatalogFiltersPanel
            filters={filters}
            onChange={update}
            onClear={clear}
            hideCategories={hideCategories}
            hideCollections={hideCollections}
          />
          <Button className="mt-6 w-full" onClick={() => setMobileFiltersOpen(false)}>
            {l("View")} {meta?.total ?? 0} {l("pieces")}
          </Button>
        </DialogContent>
      </Dialog>
    </div>
  );
}

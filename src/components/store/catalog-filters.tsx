"use client";

import { useEffect, useState } from "react";
import { Check, ChevronDown, X } from "lucide-react";
import { useFilters } from "@/lib/hooks";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/form";

export interface CatalogFilterState {
  search?: string;
  category?: string;
  collection?: string;
  brand?: string;
  min_price?: string;
  max_price?: string;
  size?: string;
  color?: string;
  availability?: string;
  sale?: string;
  sort?: string;
  page?: number;
}

function FilterSection({
  title,
  children,
  defaultOpen = true,
}: {
  title: string;
  children: React.ReactNode;
  defaultOpen?: boolean;
}) {
  return (
    <details open={defaultOpen} className="group border-b border-line py-4">
      <summary className="flex cursor-pointer list-none items-center justify-between text-[10px] uppercase tracking-[0.18em] text-ink">
        {title}
        <ChevronDown className="h-3.5 w-3.5 text-stone transition-transform group-open:rotate-180" />
      </summary>
      <div className="pt-3.5">{children}</div>
    </details>
  );
}

function OptionRow({
  label,
  active,
  onClick,
  count,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
  count?: number;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "flex w-full items-center justify-between py-1.5 text-left text-[12.5px] transition-colors",
        active ? "text-ink" : "text-stone hover:text-ink",
      )}
    >
      <span className="flex items-center gap-2">
        <span
          className={cn(
            "flex h-3 w-3 items-center justify-center border",
            active ? "border-ink bg-ink text-cream" : "border-line",
          )}
        >
          {active ? <Check className="h-2 w-2" /> : null}
        </span>
        {label}
      </span>
      {typeof count === "number" ? <span className="text-[10px] text-stone/70">{count}</span> : null}
    </button>
  );
}

export function CatalogFiltersPanel({
  filters,
  onChange,
  onClear,
  hideCategories = false,
  hideCollections = false,
}: {
  filters: CatalogFilterState;
  onChange: (patch: Partial<CatalogFilterState>) => void;
  onClear: () => void;
  hideCategories?: boolean;
  hideCollections?: boolean;
}) {
  const { data } = useFilters();
  const [minPrice, setMinPrice] = useState(filters.min_price ?? "");
  const [maxPrice, setMaxPrice] = useState(filters.max_price ?? "");

  useEffect(() => {
    setMinPrice(filters.min_price ?? "");
    setMaxPrice(filters.max_price ?? "");
  }, [filters.min_price, filters.max_price]);

  const categories = data?.categories ?? [];
  const parents = categories.filter((category) => !category.parent_id);

  const hasActive =
    Boolean(filters.search) ||
    Boolean(filters.category) ||
    Boolean(filters.collection) ||
    Boolean(filters.brand) ||
    Boolean(filters.size) ||
    Boolean(filters.color) ||
    Boolean(filters.min_price) ||
    Boolean(filters.max_price) ||
    Boolean(filters.availability) ||
    Boolean(filters.sale);

  return (
    <div>
      <div className="flex items-center justify-between border-b border-line pb-4">
        <p className="text-[10px] uppercase tracking-[0.2em] text-ink">Filters</p>
        {hasActive ? (
          <button
            type="button"
            onClick={onClear}
            className="flex items-center gap-1 text-[10px] uppercase tracking-[0.14em] text-stone transition-colors hover:text-ink"
          >
            <X className="h-3 w-3" /> Clear
          </button>
        ) : null}
      </div>

      {!hideCategories && parents.length > 0 ? (
        <FilterSection title="Category">
          <div className="space-y-0.5">
            {parents.map((parent) => (
              <div key={parent.id}>
                <OptionRow
                  label={parent.name}
                  active={filters.category === parent.slug}
                  onClick={() =>
                    onChange({ category: filters.category === parent.slug ? undefined : parent.slug })
                  }
                />
                {categories
                  .filter((child) => child.parent_id === parent.id)
                  .map((child) => (
                    <div key={child.id} className="pl-5">
                      <OptionRow
                        label={child.name}
                        active={filters.category === child.slug}
                        onClick={() =>
                          onChange({ category: filters.category === child.slug ? undefined : child.slug })
                        }
                      />
                    </div>
                  ))}
              </div>
            ))}
          </div>
        </FilterSection>
      ) : null}

      {!hideCollections && (data?.collections ?? []).length > 0 ? (
        <FilterSection title="Collection">
          <div className="space-y-0.5">
            {(data?.collections ?? []).map((collection) => (
              <OptionRow
                key={collection.id}
                label={collection.name}
                active={filters.collection === collection.slug}
                onClick={() =>
                  onChange({ collection: filters.collection === collection.slug ? undefined : collection.slug })
                }
              />
            ))}
          </div>
        </FilterSection>
      ) : null}

      <FilterSection title="Availability">
        <div className="space-y-0.5">
          <OptionRow
            label="In stock"
            active={filters.availability === "in_stock"}
            onClick={() =>
              onChange({ availability: filters.availability === "in_stock" ? undefined : "in_stock" })
            }
          />
          <OptionRow label="On sale" active={Boolean(filters.sale)} onClick={() => onChange({ sale: filters.sale ? undefined : "1" })} />
        </div>
      </FilterSection>

      {(data?.sizes ?? []).length > 0 ? (
        <FilterSection title="Size">
          <div className="flex flex-wrap gap-1.5">
            {(data?.sizes ?? []).map((size) => (
              <button
                key={size}
                type="button"
                onClick={() => onChange({ size: filters.size === size ? undefined : size })}
                className={cn(
                  "min-w-9 border px-2 py-1.5 text-[11px] transition-colors",
                  filters.size === size
                    ? "border-ink bg-ink text-cream"
                    : "border-line text-stone hover:border-ink hover:text-ink",
                )}
              >
                {size}
              </button>
            ))}
          </div>
        </FilterSection>
      ) : null}

      {(data?.colors ?? []).length > 0 ? (
        <FilterSection title="Colour">
          <div className="flex flex-wrap gap-2">
            {(data?.colors ?? []).map((color) => (
              <button
                key={color.value}
                type="button"
                title={color.value}
                onClick={() => onChange({ color: filters.color === color.value ? undefined : color.value })}
                className={cn(
                  "flex h-7 w-7 items-center justify-center rounded-full border transition-all",
                  filters.color === color.value ? "border-ink ring-1 ring-ink ring-offset-2" : "border-ink/10",
                )}
                style={{ backgroundColor: color.hex ?? "#ded0bc" }}
              >
                <span className="sr-only">{color.value}</span>
              </button>
            ))}
          </div>
        </FilterSection>
      ) : null}

      <FilterSection title="Brand">
        <div className="space-y-0.5">
          {(data?.brands ?? []).map((brand) => (
            <OptionRow
              key={brand.id}
              label={brand.name}
              active={filters.brand === brand.slug}
              onClick={() => onChange({ brand: filters.brand === brand.slug ? undefined : brand.slug })}
            />
          ))}
        </div>
      </FilterSection>

      <FilterSection title="Price">
        <div className="flex items-center gap-2">
          <Input
            inputMode="numeric"
            placeholder={data ? String(Math.floor(data.price_range.min)) : "Min"}
            value={minPrice}
            onChange={(event) => setMinPrice(event.target.value.replace(/[^\d.]/g, ""))}
            className="h-9 text-xs"
          />
          <span className="text-stone">—</span>
          <Input
            inputMode="numeric"
            placeholder={data ? String(Math.ceil(data.price_range.max)) : "Max"}
            value={maxPrice}
            onChange={(event) => setMaxPrice(event.target.value.replace(/[^\d.]/g, ""))}
            className="h-9 text-xs"
          />
        </div>
        <Button
          size="sm"
          variant="outline"
          className="mt-2.5 w-full"
          onClick={() => onChange({ min_price: minPrice || undefined, max_price: maxPrice || undefined })}
        >
          Apply price
        </Button>
      </FilterSection>
    </div>
  );
}

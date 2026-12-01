"use client";

import { useEffect, useMemo, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { ArrowDownUp, Boxes, History, Plus } from "lucide-react";
import { toast } from "sonner";
import { admin, ApiError } from "@/lib/api";
import { useAdminList, useDebouncedValue, useRefreshAdmin } from "@/lib/admin";
import type { InventoryMovement, Product, ProductVariant } from "@/lib/types";
import { cn, formatDateTime } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { AdminField } from "@/components/ui/form";
import { AdminPageHeader, AdminPanel, Table, TableWrap, TBody, TD, TH, THead, TR } from "@/components/ui/table";
import {
  AdminEmpty,
  AdminError,
  AdminInput,
  AdminModal,
  AdminPagination,
  AdminSearch,
  AdminSelect,
  AdminTableSkeleton,
  AdminTextarea,
  AdminThumb,
  AdminToolbar,
} from "./admin-ui";

type StockRow = ProductVariant & {
  product?: (Pick<Product, "id" | "name" | "thumbnail" | "sku"> & { thumbnail_url?: string | null }) | null;
};

const movementTypes = [
  { value: "restock", label: "Restock" },
  { value: "adjustment", label: "Adjustment" },
  { value: "return", label: "Return" },
  { value: "damage", label: "Damage" },
];

export function InventoryView() {
  const [tab, setTab] = useState<"stock" | "movements">("stock");
  const [page, setPage] = useState(1);
  const [movementsPage, setMovementsPage] = useState(1);
  const [search, setSearch] = useState("");
  const [lowOnly, setLowOnly] = useState(false);
  const [adjusting, setAdjusting] = useState<StockRow | null>(null);
  const [quantity, setQuantity] = useState("");
  const [type, setType] = useState("restock");
  const [note, setNote] = useState("");
  const [error, setError] = useState<string | null>(null);

  const debouncedSearch = useDebouncedValue(search);
  const refresh = useRefreshAdmin();

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("filter") === "low") setLowOnly(true);
  }, []);

  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, lowOnly]);

  const params = useMemo(
    () => ({ page, search: debouncedSearch || undefined, filter: lowOnly ? "low" : undefined }),
    [page, debouncedSearch, lowOnly],
  );

  const stockQuery = useAdminList<StockRow>("inventory", "/admin/inventory", params);
  const movementsQuery = useAdminList<InventoryMovement>("movements", "/admin/inventory/movements", {
    page: movementsPage,
  });

  const variants = stockQuery.data?.data ?? [];
  const meta = stockQuery.data?.meta;
  const movements = movementsQuery.data?.data ?? [];
  const movementMeta = movementsQuery.data?.meta;

  const adjust = useMutation({
    mutationFn: (payload: { id: number; body: Record<string, unknown> }) =>
      admin.post<ProductVariant>(`/admin/inventory/${payload.id}/adjust`, payload.body),
    onSuccess: (result) => {
      toast.success(result.message);
      void refresh("inventory");
      void refresh("movements");
      closeAdjust();
    },
    onError: (mutationError) => setError(mutationError instanceof ApiError ? mutationError.message : "Could not update stock."),
  });

  function openAdjust(row: StockRow) {
    setAdjusting(row);
    setQuantity("");
    setType("restock");
    setNote("");
    setError(null);
  }

  function closeAdjust() {
    setAdjusting(null);
    setQuantity("");
    setNote("");
    setError(null);
  }

  function submitAdjust() {
    if (!adjusting) return;
    const amount = Number(quantity);
    if (!Number.isFinite(amount) || amount === 0) {
      setError("Enter a non-zero quantity. Use a negative number to remove stock.");
      return;
    }
    setError(null);
    adjust.mutate({ id: adjusting.id, body: { quantity: amount, type, note: note.trim() || null } });
  }

  const projected = adjusting ? Number(adjusting.stock) + (Number(quantity) || 0) : 0;

  return (
    <div className="space-y-5">
      <AdminPageHeader
        eyebrow="Catalogue"
        title="Inventory"
        description="Keep stock honest — adjust counts and trace every movement."
      />

      <div className="flex w-fit gap-1 rounded-md border border-admin-line bg-admin-panel p-1">
        <button
          type="button"
          onClick={() => setTab("stock")}
          className={cn(
            "flex items-center gap-1.5 rounded px-3 py-1.5 text-xs transition-colors",
            tab === "stock" ? "bg-admin-soft font-medium text-admin-text" : "text-admin-muted hover:text-admin-text",
          )}
        >
          <Boxes className="h-3.5 w-3.5" /> Stock
        </button>
        <button
          type="button"
          onClick={() => setTab("movements")}
          className={cn(
            "flex items-center gap-1.5 rounded px-3 py-1.5 text-xs transition-colors",
            tab === "movements" ? "bg-admin-soft font-medium text-admin-text" : "text-admin-muted hover:text-admin-text",
          )}
        >
          <History className="h-3.5 w-3.5" /> Movements
        </button>
      </div>

      {tab === "stock" ? (
        <AdminPanel className="space-y-4 p-4 sm:p-5">
          <AdminToolbar>
            <AdminSearch
              value={search}
              onChange={setSearch}
              placeholder="Search SKU or product…"
              className="w-full sm:w-80"
            />
            <label className="flex cursor-pointer items-center gap-2 text-xs text-admin-muted">
              <input
                type="checkbox"
                checked={lowOnly}
                onChange={(event) => setLowOnly(event.target.checked)}
                className="h-3.5 w-3.5 accent-[var(--admin-accent)]"
              />
              Low stock only (≤ 5)
            </label>
            <span className="text-xs text-admin-muted sm:ml-auto">
              {meta ? `${meta.total} variants` : stockQuery.isLoading ? "Loading…" : ""}
            </span>
          </AdminToolbar>

          {stockQuery.isError ? (
            <AdminError message="We could not load inventory." onRetry={() => void stockQuery.refetch()} />
          ) : stockQuery.isLoading ? (
            <AdminTableSkeleton rows={7} cols={5} />
          ) : variants.length === 0 ? (
            <AdminEmpty title="No variants found" description="Adjust the filters or add variants from a product." />
          ) : (
            <TableWrap>
              <Table>
                <THead>
                  <TR className="hover:bg-transparent">
                    <TH>Product</TH>
                    <TH>Variant</TH>
                    <TH>Stock</TH>
                    <TH>Status</TH>
                    <TH className="text-right">Adjust</TH>
                  </TR>
                </THead>
                <TBody>
                  {variants.map((variant) => {
                    const attributes = (variant.attributeValues ?? []).map((value) => value.value).join(" · ");
                    return (
                      <TR key={variant.id}>
                        <TD>
                          <div className="flex items-center gap-3">
                            <AdminThumb src={variant.product?.thumbnail} alt={variant.product?.name} />
                            <div className="min-w-0">
                              <span className="block truncate text-sm text-admin-text">
                                {variant.product?.name ?? "—"}
                              </span>
                              <span className="block text-[11px] text-admin-muted">
                                {variant.product?.sku ?? "—"}
                              </span>
                            </div>
                          </div>
                        </TD>
                        <TD>
                          <span className="block text-xs text-admin-text">{variant.sku}</span>
                          {attributes ? <span className="block text-[11px] text-admin-muted">{attributes}</span> : null}
                        </TD>
                        <TD>
                          <span
                            className={cn(
                              "text-sm font-medium",
                              Number(variant.stock) <= 0
                                ? "text-danger"
                                : Number(variant.stock) <= 5
                                  ? "text-warning"
                                  : "text-admin-text",
                            )}
                          >
                            {variant.stock}
                          </span>
                        </TD>
                        <TD>
                          <Badge
                            variant={
                              Number(variant.stock) <= 0 ? "danger" : Number(variant.stock) <= 5 ? "warning" : "success"
                            }
                          >
                            {Number(variant.stock) <= 0 ? "Out of stock" : Number(variant.stock) <= 5 ? "Low" : "In stock"}
                          </Badge>
                        </TD>
                        <TD>
                          <div className="flex justify-end">
                            <Button variant="adminOutline" size="sm" onClick={() => openAdjust(variant)}>
                              <ArrowDownUp className="h-3.5 w-3.5" /> Adjust
                            </Button>
                          </div>
                        </TD>
                      </TR>
                    );
                  })}
                </TBody>
              </Table>
            </TableWrap>
          )}

          <AdminPagination
            page={meta?.current_page ?? 1}
            lastPage={meta?.last_page ?? 1}
            total={meta?.total}
            onChange={setPage}
          />
        </AdminPanel>
      ) : (
        <AdminPanel className="space-y-4 p-4 sm:p-5">
          {movementsQuery.isError ? (
            <AdminError message="We could not load stock movements." onRetry={() => void movementsQuery.refetch()} />
          ) : movementsQuery.isLoading ? (
            <AdminTableSkeleton rows={7} cols={5} />
          ) : movements.length === 0 ? (
            <AdminEmpty title="No movements yet" description="Stock changes will be logged here automatically." />
          ) : (
            <TableWrap>
              <Table>
                <THead>
                  <TR className="hover:bg-transparent">
                    <TH>When</TH>
                    <TH>Product</TH>
                    <TH>Change</TH>
                    <TH>Type</TH>
                    <TH>Reference</TH>
                    <TH>By</TH>
                  </TR>
                </THead>
                <TBody>
                  {movements.map((movement) => (
                    <TR key={movement.id}>
                      <TD className="whitespace-nowrap text-xs text-admin-muted">
                        {formatDateTime(movement.created_at)}
                      </TD>
                      <TD>
                        <span className="block text-sm text-admin-text">{movement.variant?.product?.name ?? "—"}</span>
                        <span className="block text-[11px] text-admin-muted">{movement.variant?.sku ?? "—"}</span>
                      </TD>
                      <TD>
                        <span
                          className={cn(
                            "text-sm font-medium",
                            movement.quantity > 0 ? "text-success" : "text-danger",
                          )}
                        >
                          {movement.quantity > 0 ? `+${movement.quantity}` : movement.quantity}
                        </span>
                      </TD>
                      <TD className="text-xs capitalize text-admin-muted">{movement.type.replace(/_/g, " ")}</TD>
                      <TD className="text-xs text-admin-muted">
                        {movement.reference ?? "—"}
                        {movement.note ? <span className="block text-[11px]">{movement.note}</span> : null}
                      </TD>
                      <TD className="text-xs text-admin-muted">{movement.user?.name ?? "System"}</TD>
                    </TR>
                  ))}
                </TBody>
              </Table>
            </TableWrap>
          )}

          <AdminPagination
            page={movementMeta?.current_page ?? 1}
            lastPage={movementMeta?.last_page ?? 1}
            total={movementMeta?.total}
            onChange={setMovementsPage}
          />
        </AdminPanel>
      )}

      <AdminModal
        open={Boolean(adjusting)}
        onOpenChange={(open) => (!open ? closeAdjust() : null)}
        title="Adjust stock"
        description={adjusting ? `${adjusting.product?.name ?? "Variant"} · ${adjusting.sku}` : undefined}
        footer={
          <>
            <Button variant="adminOutline" size="sm" onClick={closeAdjust} disabled={adjust.isPending}>
              Cancel
            </Button>
            <Button variant="admin" size="sm" onClick={submitAdjust} loading={adjust.isPending}>
              <Plus className="h-3.5 w-3.5" /> Apply adjustment
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <div className="flex items-center justify-between rounded-md border border-admin-line bg-admin-soft px-4 py-3">
            <span className="text-xs text-admin-muted">Current stock</span>
            <span className="text-sm font-medium text-admin-text">{adjusting?.stock ?? 0}</span>
          </div>

          {error ? (
            <p className="rounded-md border border-danger/30 bg-danger/10 px-3 py-2 text-xs text-danger">{error}</p>
          ) : null}

          <div className="grid gap-4 sm:grid-cols-2">
            <AdminField
              label="Quantity"
              htmlFor="adjust-quantity"
              hint="Positive to add, negative to remove."
            >
              <AdminInput
                id="adjust-quantity"
                type="number"
                value={quantity}
                onChange={(event) => setQuantity(event.target.value)}
                placeholder="e.g. 12 or -3"
              />
            </AdminField>
            <AdminField label="Reason" htmlFor="adjust-type">
              <AdminSelect id="adjust-type" value={type} onChange={(event) => setType(event.target.value)}>
                {movementTypes.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </AdminSelect>
            </AdminField>
            <AdminField label="Note" htmlFor="adjust-note" className="sm:col-span-2">
              <AdminTextarea
                id="adjust-note"
                value={note}
                onChange={(event) => setNote(event.target.value)}
                rows={2}
                placeholder="Supplier delivery, stocktake correction…"
              />
            </AdminField>
          </div>

          <div className="flex items-center justify-between rounded-md border border-admin-line px-4 py-3">
            <span className="text-xs text-admin-muted">After adjustment</span>
            <span
              className={cn(
                "text-sm font-medium",
                projected < 0 ? "text-danger" : projected <= 5 ? "text-warning" : "text-success",
              )}
            >
              {projected}
            </span>
          </div>
        </div>
      </AdminModal>
    </div>
  );
}

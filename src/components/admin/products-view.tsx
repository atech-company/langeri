"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useMutation } from "@tanstack/react-query";
import { Copy, Eye, EyeOff, Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { admin } from "@/lib/api";
import { useAdminList, useDebouncedValue, useRefreshAdmin } from "@/lib/admin";
import type { Category, Product } from "@/lib/types";
import { formatMoney } from "@/lib/utils";
import { Badge, StatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { AdminPageHeader, AdminPanel, Table, TableWrap, TBody, TD, TH, THead, TR } from "@/components/ui/table";
import {
  AdminConfirm,
  AdminEmpty,
  AdminError,
  AdminPagination,
  AdminSearch,
  AdminSelect,
  AdminTableSkeleton,
  AdminThumb,
  AdminToolbar,
} from "./admin-ui";

export function ProductsView() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [confirm, setConfirm] = useState<Product | null>(null);
  const debouncedSearch = useDebouncedValue(search);

  /* Honour /admin/products?status=pending style deep links. */
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("category_id")) setCategoryId(params.get("category_id") ?? "");
  }, []);

  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, status, categoryId]);

  const params = useMemo(
    () => ({
      page,
      search: debouncedSearch || undefined,
      status: status || undefined,
      category_id: categoryId || undefined,
    }),
    [page, debouncedSearch, status, categoryId],
  );

  const productsQuery = useAdminList<Product>("products", "/admin/products", params);
  const categories = useAdminList<Category>("categories", "/admin/categories");
  const refresh = useRefreshAdmin();

  const products = productsQuery.data?.data ?? [];
  const meta = productsQuery.data?.meta;

  const toggle = useMutation({
    mutationFn: (id: number) => admin.post<Product>(`/admin/products/${id}/toggle`),
    onSuccess: (result) => {
      toast.success(result.message);
      void refresh("products");
    },
    onError: (error: Error) => toast.error(error.message),
  });

  const duplicate = useMutation({
    mutationFn: (id: number) => admin.post<Product>(`/admin/products/${id}/duplicate`),
    onSuccess: (result) => {
      toast.success(result.message);
      void refresh("products");
    },
    onError: (error: Error) => toast.error(error.message),
  });

  const remove = useMutation({
    mutationFn: (id: number) => admin.delete(`/admin/products/${id}`),
    onSuccess: (result) => {
      toast.success(result.message);
      setConfirm(null);
      void refresh("products");
    },
    onError: (error: Error) => toast.error(error.message),
  });

  const busy = toggle.isPending || duplicate.isPending;

  return (
    <div className="space-y-5">
      <AdminPageHeader
        eyebrow="Catalogue"
        title="Products"
        description="The heart of the house — every piece, its variants, pricing and visibility."
        action={
          <Button asChild variant="admin" size="sm">
            <Link href="/admin/products/new">
              <Plus className="h-3.5 w-3.5" /> New product
            </Link>
          </Button>
        }
      />

      <AdminPanel className="space-y-4 p-4 sm:p-5">
        <AdminToolbar>
          <AdminSearch
            value={search}
            onChange={setSearch}
            placeholder="Search by name or SKU…"
            className="w-full sm:w-72"
          />
          <AdminSelect
            value={categoryId}
            onChange={(event) => setCategoryId(event.target.value)}
            className="w-full sm:w-48"
            aria-label="Filter by category"
          >
            <option value="">All categories</option>
            {(categories.data?.data ?? []).map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </AdminSelect>
          <AdminSelect
            value={status}
            onChange={(event) => setStatus(event.target.value)}
            className="w-full sm:w-40"
            aria-label="Filter by status"
          >
            <option value="">Any status</option>
            <option value="active">Published</option>
            <option value="draft">Draft</option>
          </AdminSelect>
          <span className="text-xs text-admin-muted sm:ml-auto">
            {meta ? `${meta.total} products` : productsQuery.isLoading ? "Loading…" : ""}
          </span>
        </AdminToolbar>

        {productsQuery.isError ? (
          <AdminError message="We could not load the catalogue." onRetry={() => void productsQuery.refetch()} />
        ) : productsQuery.isLoading ? (
          <AdminTableSkeleton rows={7} cols={6} />
        ) : products.length === 0 ? (
          <AdminEmpty
            title="No products found"
            description="Try a different search or filter, or add the first piece to the catalogue."
            action={
              <Button asChild variant="admin" size="sm">
                <Link href="/admin/products/new">
                  <Plus className="h-3.5 w-3.5" /> New product
                </Link>
              </Button>
            }
          />
        ) : (
          <TableWrap>
            <Table>
              <THead>
                <TR className="hover:bg-transparent">
                  <TH>Product</TH>
                  <TH>SKU</TH>
                  <TH>Category</TH>
                  <TH>Price</TH>
                  <TH>Variants</TH>
                  <TH>Status</TH>
                  <TH className="text-right">Actions</TH>
                </TR>
              </THead>
              <TBody>
                {products.map((product) => (
                  <TR key={product.id}>
                    <TD>
                      <div className="flex items-center gap-3">
                        <AdminThumb src={product.thumbnail} alt={product.name} />
                        <div className="min-w-0">
                          <Link
                            href={`/admin/products/${product.id}`}
                            className="block truncate text-sm font-medium text-admin-text hover:underline"
                          >
                            {product.name}
                          </Link>
                          <span className="block text-[11px] text-admin-muted">/{product.slug}</span>
                        </div>
                      </div>
                    </TD>
                    <TD className="whitespace-nowrap text-xs text-admin-muted">{product.sku}</TD>
                    <TD className="whitespace-nowrap text-xs text-admin-muted">{product.category?.name ?? "—"}</TD>
                    <TD className="whitespace-nowrap">
                      <span className="text-sm text-admin-text">
                        {formatMoney(product.sale_price ?? product.price)}
                      </span>
                      {product.sale_price ? (
                        <span className="ml-1.5 text-[11px] text-admin-muted line-through">
                          {formatMoney(product.price)}
                        </span>
                      ) : null}
                    </TD>
                    <TD className="whitespace-nowrap text-xs text-admin-muted">{product.variants_count ?? 0}</TD>
                    <TD>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <StatusBadge status={product.is_active ? "active" : "inactive"} />
                        {product.is_featured ? <Badge variant="gold">Featured</Badge> : null}
                      </div>
                    </TD>
                    <TD>
                      <div className="flex items-center justify-end gap-1">
                        <Button asChild variant="adminGhost" size="iconSm" aria-label={`Edit ${product.name}`}>
                          <Link href={`/admin/products/${product.id}`}>
                            <Pencil className="h-3.5 w-3.5" />
                          </Link>
                        </Button>
                        <Button
                          type="button"
                          variant="adminGhost"
                          size="iconSm"
                          aria-label="Duplicate product"
                          disabled={busy}
                          onClick={() => duplicate.mutate(product.id)}
                        >
                          <Copy className="h-3.5 w-3.5" />
                        </Button>
                        <Button
                          type="button"
                          variant="adminGhost"
                          size="iconSm"
                          aria-label={product.is_active ? "Unpublish product" : "Publish product"}
                          disabled={busy}
                          onClick={() => toggle.mutate(product.id)}
                        >
                          {product.is_active ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                        </Button>
                        <Button
                          type="button"
                          variant="adminGhost"
                          size="iconSm"
                          className="text-danger hover:bg-danger/10 hover:text-danger"
                          aria-label="Delete product"
                          onClick={() => setConfirm(product)}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </TD>
                  </TR>
                ))}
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

      <AdminConfirm
        open={Boolean(confirm)}
        onOpenChange={(open) => (!open ? setConfirm(null) : null)}
        title="Delete product?"
        description={`“${confirm?.name ?? "This product"}” will be removed from the catalogue. Orders holding it keep their snapshot.`}
        confirmLabel="Delete product"
        loading={remove.isPending}
        onConfirm={() => (confirm ? remove.mutate(confirm.id) : null)}
      />
    </div>
  );
}

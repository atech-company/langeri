"use client";

import { useEffect, useMemo, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { admin, ApiError } from "@/lib/api";
import { useAdminList, useDebouncedValue, useRefreshAdmin } from "@/lib/admin";
import type { Coupon } from "@/lib/types";
import { formatDate, formatMoney } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { AdminField } from "@/components/ui/form";
import { AdminPageHeader, AdminPanel, Table, TableWrap, TBody, TD, TH, THead, TR } from "@/components/ui/table";
import {
  AdminConfirm,
  AdminEmpty,
  AdminError,
  AdminInput,
  AdminModal,
  AdminPagination,
  AdminSearch,
  AdminSelect,
  AdminTableSkeleton,
  AdminTextarea,
  AdminToggleField,
  AdminToolbar,
} from "./admin-ui";

interface CouponDraft {
  code: string;
  description: string;
  type: "percentage" | "fixed";
  value: string;
  min_order_amount: string;
  starts_at: string;
  expires_at: string;
  usage_limit: string;
  is_active: boolean;
}

const emptyDraft: CouponDraft = {
  code: "",
  description: "",
  type: "percentage",
  value: "",
  min_order_amount: "",
  starts_at: "",
  expires_at: "",
  usage_limit: "",
  is_active: true,
};

function toDateTimeInput(value?: string | null) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const pad = (input: number) => String(input).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(
    date.getMinutes(),
  )}`;
}

export function CouponsView() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebouncedValue(search);
  const refresh = useRefreshAdmin();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Coupon | null>(null);
  const [draft, setDraft] = useState<CouponDraft>(emptyDraft);
  const [errors, setErrors] = useState<Record<string, string[]>>({});
  const [banner, setBanner] = useState<string | null>(null);
  const [confirm, setConfirm] = useState<Coupon | null>(null);

  useEffect(() => {
    setPage(1);
  }, [debouncedSearch]);

  const params = useMemo(() => ({ page, search: debouncedSearch || undefined }), [page, debouncedSearch]);
  const couponsQuery = useAdminList<Coupon>("coupons", "/admin/coupons", params);
  const coupons = couponsQuery.data?.data ?? [];
  const meta = couponsQuery.data?.meta;

  const save = useMutation({
    mutationFn: (payload: Record<string, unknown>) =>
      editing ? admin.put<Coupon>(`/admin/coupons/${editing.id}`, payload) : admin.post<Coupon>("/admin/coupons", payload),
    onSuccess: (result) => {
      toast.success(result.message);
      void refresh("coupons");
      close();
    },
    onError: (error) => {
      if (error instanceof ApiError) {
        setErrors(error.errors ?? {});
        setBanner(error.message);
      } else {
        setBanner("We could not save this coupon.");
      }
    },
  });

  const remove = useMutation({
    mutationFn: (id: number) => admin.delete(`/admin/coupons/${id}`),
    onSuccess: (result) => {
      toast.success(result.message);
      setConfirm(null);
      void refresh("coupons");
    },
    onError: (error: Error) => toast.error(error.message),
  });

  function close() {
    setDialogOpen(false);
    setEditing(null);
    setDraft(emptyDraft);
    setErrors({});
    setBanner(null);
  }

  function openCreate() {
    setEditing(null);
    setDraft(emptyDraft);
    setErrors({});
    setBanner(null);
    setDialogOpen(true);
  }

  function openEdit(coupon: Coupon) {
    setEditing(coupon);
    setDraft({
      code: coupon.code,
      description: coupon.description ?? "",
      type: coupon.type,
      value: String(coupon.value ?? ""),
      min_order_amount: coupon.min_order_amount != null ? String(coupon.min_order_amount) : "",
      starts_at: toDateTimeInput(coupon.starts_at),
      expires_at: toDateTimeInput(coupon.expires_at),
      usage_limit: coupon.usage_limit != null ? String(coupon.usage_limit) : "",
      is_active: coupon.is_active,
    });
    setErrors({});
    setBanner(null);
    setDialogOpen(true);
  }

  function submit() {
    setBanner(null);
    setErrors({});
    if (!draft.code.trim()) {
      setBanner("A coupon code is required.");
      return;
    }
    if (!draft.value || Number.isNaN(Number(draft.value))) {
      setBanner("Enter a valid discount value.");
      return;
    }

    save.mutate({
      code: draft.code.trim().toUpperCase(),
      description: draft.description.trim() || null,
      type: draft.type,
      value: Number(draft.value),
      min_order_amount: draft.min_order_amount ? Number(draft.min_order_amount) : null,
      starts_at: draft.starts_at || null,
      expires_at: draft.expires_at || null,
      usage_limit: draft.usage_limit ? Number(draft.usage_limit) : null,
      is_active: draft.is_active,
    });
  }

  return (
    <div className="space-y-5">
      <AdminPageHeader
        eyebrow="Catalogue"
        title="Coupons"
        description="Private offers, seasonal codes and first-order welcomes."
        action={
          <Button variant="admin" size="sm" onClick={openCreate}>
            <Plus className="h-3.5 w-3.5" /> New coupon
          </Button>
        }
      />

      <AdminPanel className="space-y-4 p-4 sm:p-5">
        <AdminToolbar>
          <AdminSearch value={search} onChange={setSearch} placeholder="Search code…" className="w-full sm:w-72" />
          <span className="text-xs text-admin-muted sm:ml-auto">
            {meta ? `${meta.total} coupons` : couponsQuery.isLoading ? "Loading…" : ""}
          </span>
        </AdminToolbar>

        {couponsQuery.isError ? (
          <AdminError message="We could not load coupons." onRetry={() => void couponsQuery.refetch()} />
        ) : couponsQuery.isLoading ? (
          <AdminTableSkeleton rows={6} cols={5} />
        ) : coupons.length === 0 ? (
          <AdminEmpty
            title="No coupons yet"
            description="Create a code to welcome first-time clients or reward returning ones."
            action={
              <Button variant="admin" size="sm" onClick={openCreate}>
                <Plus className="h-3.5 w-3.5" /> New coupon
              </Button>
            }
          />
        ) : (
          <TableWrap>
            <Table>
              <THead>
                <TR className="hover:bg-transparent">
                  <TH>Code</TH>
                  <TH>Discount</TH>
                  <TH>Minimum</TH>
                  <TH>Usage</TH>
                  <TH>Window</TH>
                  <TH>Status</TH>
                  <TH className="text-right">Actions</TH>
                </TR>
              </THead>
              <TBody>
                {coupons.map((coupon) => (
                  <TR key={coupon.id}>
                    <TD>
                      <span className="font-mono text-sm font-medium tracking-wide text-admin-text">{coupon.code}</span>
                      {coupon.description ? (
                        <span className="block max-w-xs truncate text-[11px] text-admin-muted">{coupon.description}</span>
                      ) : null}
                    </TD>
                    <TD className="whitespace-nowrap text-sm text-admin-text">
                      {coupon.type === "percentage" ? `${Number(coupon.value)}%` : formatMoney(coupon.value)}
                    </TD>
                    <TD className="whitespace-nowrap text-xs text-admin-muted">
                      {coupon.min_order_amount ? formatMoney(coupon.min_order_amount) : "—"}
                    </TD>
                    <TD className="whitespace-nowrap text-xs text-admin-muted">
                      {coupon.usages_count ?? 0}
                      {coupon.usage_limit ? ` / ${coupon.usage_limit}` : " / ∞"}
                    </TD>
                    <TD className="whitespace-nowrap text-xs text-admin-muted">
                      {coupon.starts_at || coupon.expires_at
                        ? `${coupon.starts_at ? formatDate(coupon.starts_at) : "—"} → ${
                            coupon.expires_at ? formatDate(coupon.expires_at) : "—"
                          }`
                        : "Always"}
                    </TD>
                    <TD>
                      <Badge variant={coupon.is_active ? "success" : "neutral"}>
                        {coupon.is_active ? "Active" : "Paused"}
                      </Badge>
                    </TD>
                    <TD>
                      <div className="flex items-center justify-end gap-1">
                        <Button variant="adminGhost" size="iconSm" aria-label="Edit coupon" onClick={() => openEdit(coupon)}>
                          <Pencil className="h-3.5 w-3.5" />
                        </Button>
                        <Button
                          variant="adminGhost"
                          size="iconSm"
                          className="text-danger hover:bg-danger/10 hover:text-danger"
                          aria-label="Delete coupon"
                          onClick={() => setConfirm(coupon)}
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

      <AdminModal
        open={dialogOpen}
        onOpenChange={(open) => (open ? setDialogOpen(true) : close())}
        title={editing ? "Edit coupon" : "New coupon"}
        description="Codes are uppercase and stack with no other discount."
        wide
        footer={
          <>
            <Button variant="adminOutline" size="sm" onClick={close} disabled={save.isPending}>
              Cancel
            </Button>
            <Button variant="admin" size="sm" onClick={submit} loading={save.isPending}>
              {editing ? "Save coupon" : "Create coupon"}
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          {banner ? (
            <p className="rounded-md border border-danger/30 bg-danger/10 px-3 py-2 text-xs text-danger">{banner}</p>
          ) : null}
          <div className="grid gap-4 sm:grid-cols-2">
            <AdminField label="Code" htmlFor="coupon-code" error={errors.code?.[0]}>
              <AdminInput
                id="coupon-code"
                value={draft.code}
                onChange={(event) => setDraft({ ...draft, code: event.target.value.toUpperCase() })}
                placeholder="WELCOME10"
                className="font-mono"
              />
            </AdminField>
            <AdminField label="Type" htmlFor="coupon-type" error={errors.type?.[0]}>
              <AdminSelect
                id="coupon-type"
                value={draft.type}
                onChange={(event) => setDraft({ ...draft, type: event.target.value as CouponDraft["type"] })}
              >
                <option value="percentage">Percentage</option>
                <option value="fixed">Fixed amount</option>
              </AdminSelect>
            </AdminField>
            <AdminField
              label={draft.type === "percentage" ? "Value (%)" : "Value (USD)"}
              htmlFor="coupon-value"
              error={errors.value?.[0]}
            >
              <AdminInput
                id="coupon-value"
                type="number"
                step="0.01"
                min={0}
                value={draft.value}
                onChange={(event) => setDraft({ ...draft, value: event.target.value })}
                placeholder={draft.type === "percentage" ? "10" : "15.00"}
              />
            </AdminField>
            <AdminField label="Minimum order (USD)" htmlFor="coupon-min" error={errors.min_order_amount?.[0]}>
              <AdminInput
                id="coupon-min"
                type="number"
                step="0.01"
                min={0}
                value={draft.min_order_amount}
                onChange={(event) => setDraft({ ...draft, min_order_amount: event.target.value })}
                placeholder="Optional"
              />
            </AdminField>
            <AdminField label="Starts at" htmlFor="coupon-start" error={errors.starts_at?.[0]}>
              <AdminInput
                id="coupon-start"
                type="datetime-local"
                value={draft.starts_at}
                onChange={(event) => setDraft({ ...draft, starts_at: event.target.value })}
              />
            </AdminField>
            <AdminField label="Expires at" htmlFor="coupon-expiry" error={errors.expires_at?.[0]}>
              <AdminInput
                id="coupon-expiry"
                type="datetime-local"
                value={draft.expires_at}
                onChange={(event) => setDraft({ ...draft, expires_at: event.target.value })}
              />
            </AdminField>
            <AdminField label="Usage limit" htmlFor="coupon-limit" error={errors.usage_limit?.[0]} hint="Leave empty for unlimited.">
              <AdminInput
                id="coupon-limit"
                type="number"
                min={1}
                value={draft.usage_limit}
                onChange={(event) => setDraft({ ...draft, usage_limit: event.target.value })}
                placeholder="∞"
              />
            </AdminField>
            <div className="flex items-end pb-1.5">
              <AdminToggleField
                label="Active"
                description="Clients can redeem this code."
                checked={draft.is_active}
                onCheckedChange={(checked) => setDraft({ ...draft, is_active: checked })}
              />
            </div>
            <AdminField label="Description" htmlFor="coupon-description" className="sm:col-span-2">
              <AdminTextarea
                id="coupon-description"
                value={draft.description}
                onChange={(event) => setDraft({ ...draft, description: event.target.value })}
                rows={2}
                placeholder="A welcome gift for the first order."
              />
            </AdminField>
          </div>
        </div>
      </AdminModal>

      <AdminConfirm
        open={Boolean(confirm)}
        onOpenChange={(open) => (!open ? setConfirm(null) : null)}
        title="Delete coupon?"
        description={`“${confirm?.code ?? "This coupon"}” will stop working immediately. Past redemptions remain recorded.`}
        confirmLabel="Delete coupon"
        loading={remove.isPending}
        onConfirm={() => (confirm ? remove.mutate(confirm.id) : null)}
      />
    </div>
  );
}

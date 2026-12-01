"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useMutation } from "@tanstack/react-query";
import { ArrowLeft, Ban, MapPin, Pencil, ShoppingBag, Wallet } from "lucide-react";
import { toast } from "sonner";
import { admin, ApiError } from "@/lib/api";
import { useAdminItem, useRefreshAdmin } from "@/lib/admin";
import type { CustomerAddress, Order, StoreUser } from "@/lib/types";
import { formatDate, formatMoney, initials } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Badge, StatusBadge } from "@/components/ui/badge";
import { AdminField } from "@/components/ui/form";
import { AdminPageHeader, AdminPanel, Table, TableWrap, TBody, TD, TH, THead, TR } from "@/components/ui/table";
import { Skeleton } from "@/components/ui/misc";
import {
  AdminConfirm,
  AdminError,
  AdminInput,
  AdminModal,
  AdminStatCard,
  AdminToggleField,
} from "./admin-ui";

type CustomerDetail = StoreUser & {
  is_active?: boolean;
  addresses?: CustomerAddress[];
  orders?: Order[];
};

interface CustomerDraft {
  name: string;
  email: string;
  phone: string;
  is_active: boolean;
}

export function CustomerDetailView({ customerId }: { customerId: number }) {
  const query = useAdminItem<CustomerDetail>("customer", `/admin/customers/${customerId}`);
  const refresh = useRefreshAdmin();
  const customer = query.data?.data;

  const [dialogOpen, setDialogOpen] = useState(false);
  const [confirmDisable, setConfirmDisable] = useState(false);
  const [draft, setDraft] = useState<CustomerDraft>({ name: "", email: "", phone: "", is_active: true });
  const [errors, setErrors] = useState<Record<string, string[]>>({});
  const [banner, setBanner] = useState<string | null>(null);

  useEffect(() => {
    if (!customer) return;
    setDraft({
      name: customer.name,
      email: customer.email,
      phone: customer.phone ?? "",
      is_active: customer.is_active !== false,
    });
  }, [customer]);

  const save = useMutation({
    mutationFn: (payload: Record<string, unknown>) =>
      admin.put<StoreUser>(`/admin/customers/${customerId}`, payload),
    onSuccess: (result) => {
      toast.success(result.message);
      void refresh("customer");
      void refresh("customers");
      setDialogOpen(false);
      setErrors({});
      setBanner(null);
    },
    onError: (error) => {
      if (error instanceof ApiError) {
        setErrors(error.errors ?? {});
        setBanner(error.message);
      } else {
        setBanner("We could not update this customer.");
      }
    },
  });

  const disable = useMutation({
    mutationFn: () => admin.delete(`/admin/customers/${customerId}`),
    onSuccess: (result) => {
      toast.success(result.message);
      setConfirmDisable(false);
      void refresh("customer");
      void refresh("customers");
    },
    onError: (error: Error) => toast.error(error.message),
  });

  if (query.isError) {
    return (
      <div className="space-y-5">
        <AdminPageHeader title="Customer" />
        <AdminPanel>
          <AdminError message="We could not load this customer." onRetry={() => void query.refetch()} />
        </AdminPanel>
      </div>
    );
  }

  if (query.isLoading || !customer) {
    return (
      <div className="space-y-5">
        <Skeleton className="h-16 w-72 rounded-lg bg-admin-soft" />
        <div className="grid gap-5 lg:grid-cols-3">
          <Skeleton className="h-64 rounded-lg bg-admin-soft lg:col-span-2" />
          <Skeleton className="h-64 rounded-lg bg-admin-soft" />
        </div>
      </div>
    );
  }

  const orders = customer.orders ?? [];
  const addresses = customer.addresses ?? [];
  const spent = orders.reduce((sum, order) => sum + Number(order.total ?? 0), 0);
  const lastOrder = orders[0];

  return (
    <div className="space-y-5">
      <Link
        href="/admin/customers"
        className="inline-flex w-fit items-center gap-1.5 text-[11px] uppercase tracking-[0.16em] text-admin-muted transition-colors hover:text-admin-text"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> All customers
      </Link>

      <AdminPageHeader
        eyebrow="Customer"
        title={customer.name}
        description={`${customer.email}${customer.phone ? ` · ${customer.phone}` : ""}`}
        action={
          <>
            <Badge variant={customer.is_active === false ? "neutral" : "success"}>
              {customer.is_active === false ? "Disabled" : "Active"}
            </Badge>
            <Button variant="adminOutline" size="sm" onClick={() => setDialogOpen(true)}>
              <Pencil className="h-3.5 w-3.5" /> Edit
            </Button>
            {customer.is_active !== false ? (
              <Button
                variant="adminOutline"
                size="sm"
                className="text-danger"
                onClick={() => setConfirmDisable(true)}
              >
                <Ban className="h-3.5 w-3.5" /> Disable
              </Button>
            ) : null}
          </>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <AdminStatCard label="Orders" value={orders.length} hint="Lifetime orders" icon={ShoppingBag} />
        <AdminStatCard label="Total spent" value={formatMoney(spent)} hint="Across all orders" icon={Wallet} />
        <AdminStatCard label="Addresses" value={addresses.length} hint="Saved addresses" icon={MapPin} />
        <AdminStatCard
          label="Last order"
          value={lastOrder ? formatDate(lastOrder.created_at) : "—"}
          hint={lastOrder ? lastOrder.order_number : "No orders yet"}
          icon={ShoppingBag}
        />
      </div>

      <div className="grid gap-5 lg:grid-cols-3">
        <AdminPanel className="lg:col-span-2 p-0">
          <div className="flex items-center justify-between border-b border-admin-line px-5 py-3.5">
            <h2 className="text-sm font-semibold text-admin-text">Recent orders</h2>
            <span className="text-xs text-admin-muted">Latest {orders.length}</span>
          </div>
          {orders.length === 0 ? (
            <p className="px-5 py-10 text-center text-xs text-admin-muted">This customer has not ordered yet.</p>
          ) : (
            <TableWrap className="rounded-none border-0">
              <Table>
                <THead>
                  <TR className="hover:bg-transparent">
                    <TH>Order</TH>
                    <TH>Date</TH>
                    <TH>Status</TH>
                    <TH className="text-right">Total</TH>
                  </TR>
                </THead>
                <TBody>
                  {orders.map((order) => (
                    <TR key={order.id}>
                      <TD>
                        <Link
                          href={`/admin/orders/${order.order_number}`}
                          className="font-medium text-admin-accent hover:underline"
                        >
                          {order.order_number}
                        </Link>
                      </TD>
                      <TD className="whitespace-nowrap text-xs text-admin-muted">{formatDate(order.created_at)}</TD>
                      <TD>
                        <StatusBadge status={order.status} />
                      </TD>
                      <TD className="whitespace-nowrap text-right text-sm text-admin-text">{formatMoney(order.total)}</TD>
                    </TR>
                  ))}
                </TBody>
              </Table>
            </TableWrap>
          )}
        </AdminPanel>

        <div className="space-y-5">
          <AdminPanel>
            <h2 className="text-sm font-semibold text-admin-text">Profile</h2>
            <div className="mt-3 flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-admin-soft text-sm font-medium text-admin-muted">
                {initials(customer.name)}
              </span>
              <div className="min-w-0">
                <p className="truncate text-sm text-admin-text">{customer.name}</p>
                <p className="truncate text-[11px] text-admin-muted">Joined {formatDate(customer.created_at)}</p>
              </div>
            </div>
            <dl className="mt-4 space-y-2 text-xs">
              <div className="flex justify-between gap-4">
                <dt className="text-admin-muted">Email</dt>
                <dd className="truncate text-admin-text">{customer.email}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-admin-muted">Phone</dt>
                <dd className="text-admin-text">{customer.phone ?? "—"}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-admin-muted">Account</dt>
                <dd className="text-admin-text">{customer.is_active === false ? "Disabled" : "Active"}</dd>
              </div>
            </dl>
          </AdminPanel>

          <AdminPanel>
            <h2 className="text-sm font-semibold text-admin-text">Addresses</h2>
            {addresses.length === 0 ? (
              <p className="mt-3 text-xs text-admin-muted">No saved addresses.</p>
            ) : (
              <ul className="mt-3 space-y-3">
                {addresses.map((address) => (
                  <li key={address.id} className="rounded-md border border-admin-line p-3 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-medium text-admin-text">
                        {address.label || address.full_name}
                      </span>
                      {address.is_default ? <Badge variant="gold">Default</Badge> : null}
                    </div>
                    <p className="mt-1 text-admin-muted">{address.full_name} · {address.phone}</p>
                    <p className="text-admin-muted">{address.line1}</p>
                    {address.line2 ? <p className="text-admin-muted">{address.line2}</p> : null}
                    <p className="text-admin-muted">
                      {[address.city, address.area, address.country].filter(Boolean).join(", ")}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </AdminPanel>
        </div>
      </div>

      <AdminModal
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        title="Edit customer"
        description="Updates apply immediately to their account."
        footer={
          <>
            <Button variant="adminOutline" size="sm" onClick={() => setDialogOpen(false)} disabled={save.isPending}>
              Cancel
            </Button>
            <Button
              variant="admin"
              size="sm"
              loading={save.isPending}
              onClick={() => {
                setBanner(null);
                setErrors({});
                if (!draft.name.trim() || !draft.email.trim()) {
                  setBanner("Name and email are required.");
                  return;
                }
                save.mutate({
                  name: draft.name.trim(),
                  email: draft.email.trim(),
                  phone: draft.phone.trim() || null,
                  is_active: draft.is_active,
                });
              }}
            >
              Save customer
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          {banner ? (
            <p className="rounded-md border border-danger/30 bg-danger/10 px-3 py-2 text-xs text-danger">{banner}</p>
          ) : null}
          <AdminField label="Name" htmlFor="customer-name" error={errors.name?.[0]}>
            <AdminInput
              id="customer-name"
              value={draft.name}
              onChange={(event) => setDraft({ ...draft, name: event.target.value })}
            />
          </AdminField>
          <AdminField label="Email" htmlFor="customer-email" error={errors.email?.[0]}>
            <AdminInput
              id="customer-email"
              type="email"
              value={draft.email}
              onChange={(event) => setDraft({ ...draft, email: event.target.value })}
            />
          </AdminField>
          <AdminField label="Phone" htmlFor="customer-phone" error={errors.phone?.[0]}>
            <AdminInput
              id="customer-phone"
              value={draft.phone}
              onChange={(event) => setDraft({ ...draft, phone: event.target.value })}
            />
          </AdminField>
          <AdminToggleField
            label="Active account"
            description="Disabled accounts cannot sign in or place orders."
            checked={draft.is_active}
            onCheckedChange={(checked) => setDraft({ ...draft, is_active: checked })}
          />
        </div>
      </AdminModal>

      <AdminConfirm
        open={confirmDisable}
        onOpenChange={(open) => (!open ? setConfirmDisable(false) : null)}
        title="Disable this account?"
        description={`${customer.name} will lose access immediately. Their order history is preserved.`}
        confirmLabel="Disable account"
        loading={disable.isPending}
        onConfirm={() => disable.mutate()}
      />
    </div>
  );
}

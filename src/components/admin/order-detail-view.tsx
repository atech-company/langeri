"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useMutation } from "@tanstack/react-query";
import { ArrowLeft, Ban, Printer, Save } from "lucide-react";
import { toast } from "sonner";
import { admin } from "@/lib/api";
import { useAdminItem, useRefreshAdmin } from "@/lib/admin";
import type { Order } from "@/lib/types";
import { formatDateTime, formatMoney, mediaUrl } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/badge";
import { AdminField } from "@/components/ui/form";
import { AdminPageHeader, AdminPanel, Table, TableWrap, TBody, TD, TH, THead, TR } from "@/components/ui/table";
import { Skeleton } from "@/components/ui/misc";
import {
  AdminConfirm,
  AdminError,
  AdminSelect,
  AdminTextarea,
} from "./admin-ui";

const ORDER_STATUSES = ["pending", "confirmed", "processing", "shipped", "delivered", "cancelled", "returned"];
const PAYMENT_STATUSES = ["unpaid", "paid", "refunded", "failed"];

export function AdminOrderDetailView({ orderNumber }: { orderNumber: string }) {
  const query = useAdminItem<Order>("order", `/admin/orders/${orderNumber}`);
  const refresh = useRefreshAdmin();
  const order = query.data?.data;

  const [status, setStatus] = useState("");
  const [paymentStatus, setPaymentStatus] = useState("");
  const [notes, setNotes] = useState("");
  const [confirmCancel, setConfirmCancel] = useState(false);

  useEffect(() => {
    if (!order) return;
    setStatus(order.status);
    setPaymentStatus(order.payment_status);
    setNotes(order.internal_notes ?? "");
  }, [order]);

  const save = useMutation({
    mutationFn: () =>
      admin.put<Order>(`/admin/orders/${orderNumber}`, {
        status,
        payment_status: paymentStatus,
        internal_notes: notes.trim() || null,
      }),
    onSuccess: (result) => {
      toast.success(result.message);
      void refresh("order");
      void refresh("orders");
    },
    onError: (error: Error) => toast.error(error.message),
  });

  const cancel = useMutation({
    mutationFn: () => admin.post<Order>(`/admin/orders/${orderNumber}/cancel`),
    onSuccess: (result) => {
      toast.success(result.message);
      setConfirmCancel(false);
      void refresh("order");
      void refresh("orders");
    },
    onError: (error: Error) => toast.error(error.message),
  });

  if (query.isError) {
    return (
      <div className="space-y-5">
        <AdminPageHeader title="Order" />
        <AdminPanel>
          <AdminError message="We could not load this order." onRetry={() => void query.refetch()} />
        </AdminPanel>
      </div>
    );
  }

  if (query.isLoading || !order) {
    return (
      <div className="space-y-5">
        <Skeleton className="h-16 w-72 rounded-lg bg-admin-soft" />
        <div className="grid gap-5 lg:grid-cols-3">
          <Skeleton className="h-80 rounded-lg bg-admin-soft lg:col-span-2" />
          <Skeleton className="h-80 rounded-lg bg-admin-soft" />
        </div>
      </div>
    );
  }

  const shipping = order.addresses?.find((address) => address.type === "shipping") ?? order.addresses?.[0];
  const items = order.items ?? [];
  const canCancel = !["cancelled", "returned"].includes(order.status);

  return (
    <div className="space-y-5">
      <Link
        href="/admin/orders"
        className="inline-flex w-fit items-center gap-1.5 text-[11px] uppercase tracking-[0.16em] text-admin-muted transition-colors hover:text-admin-text no-print"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> All orders
      </Link>

      <div className="no-print">
        <AdminPageHeader
          eyebrow="Order"
          title={order.order_number}
          description={`Placed ${formatDateTime(order.created_at)} · ${order.email}`}
          action={
            <>
              <StatusBadge status={order.status} />
              <StatusBadge status={order.payment_status} />
              <Button variant="adminOutline" size="sm" onClick={() => window.print()}>
                <Printer className="h-3.5 w-3.5" /> Invoice
              </Button>
              {canCancel ? (
                <Button variant="adminOutline" size="sm" className="text-danger" onClick={() => setConfirmCancel(true)}>
                  <Ban className="h-3.5 w-3.5" /> Cancel
                </Button>
              ) : null}
            </>
          }
        />
      </div>

      <div className="grid gap-5 lg:grid-cols-3">
        <div className="space-y-5 lg:col-span-2">
          <AdminPanel className="p-0">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-admin-line px-5 py-3.5">
              <h2 className="text-sm font-semibold text-admin-text">Items</h2>
              <span className="text-xs text-admin-muted">{items.length} pieces</span>
            </div>
            <TableWrap className="rounded-none border-0">
              <Table>
                <THead>
                  <TR className="hover:bg-transparent">
                    <TH>Piece</TH>
                    <TH>SKU</TH>
                    <TH className="text-right">Price</TH>
                    <TH className="text-right">Qty</TH>
                    <TH className="text-right">Total</TH>
                  </TR>
                </THead>
                <TBody>
                  {items.map((item) => {
                    const url = mediaUrl(item.image);
                    return (
                      <TR key={item.id}>
                        <TD>
                          <div className="flex items-center gap-3">
                            <span className="flex h-12 w-10 shrink-0 items-center justify-center overflow-hidden rounded border border-admin-line bg-admin-soft">
                              {url ? (
                                // eslint-disable-next-line @next/next/no-img-element
                                <img src={url} alt={item.product_name} className="h-full w-full object-cover" />
                              ) : null}
                            </span>
                            <div className="min-w-0">
                              <span className="block text-sm text-admin-text">{item.product_name}</span>
                              {item.variant_label ? (
                                <span className="block text-[11px] text-admin-muted">{item.variant_label}</span>
                              ) : null}
                            </div>
                          </div>
                        </TD>
                        <TD className="whitespace-nowrap text-xs text-admin-muted">{item.sku ?? "—"}</TD>
                        <TD className="whitespace-nowrap text-right text-sm text-admin-text">
                          {formatMoney(item.unit_price)}
                        </TD>
                        <TD className="text-right text-sm text-admin-text">{item.quantity}</TD>
                        <TD className="whitespace-nowrap text-right text-sm font-medium text-admin-text">
                          {formatMoney(item.total)}
                        </TD>
                      </TR>
                    );
                  })}
                </TBody>
              </Table>
            </TableWrap>
            <dl className="space-y-2 border-t border-admin-line px-5 py-4 text-sm">
              <div className="flex justify-between text-admin-muted">
                <dt>Subtotal</dt>
                <dd className="text-admin-text">{formatMoney(order.subtotal)}</dd>
              </div>
              {Number(order.discount) > 0 ? (
                <div className="flex justify-between text-admin-muted">
                  <dt>Discount</dt>
                  <dd className="text-success">−{formatMoney(order.discount)}</dd>
                </div>
              ) : null}
              <div className="flex justify-between text-admin-muted">
                <dt>Shipping</dt>
                <dd className="text-admin-text">{formatMoney(order.shipping_fee)}</dd>
              </div>
              {Number(order.tax) > 0 ? (
                <div className="flex justify-between text-admin-muted">
                  <dt>Tax</dt>
                  <dd className="text-admin-text">{formatMoney(order.tax)}</dd>
                </div>
              ) : null}
              <div className="flex justify-between border-t border-admin-line pt-2 text-base font-semibold text-admin-text">
                <dt>Total</dt>
                <dd>{formatMoney(order.total)}</dd>
              </div>
            </dl>
          </AdminPanel>

          <AdminPanel className="space-y-4 no-print">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-admin-text">Fulfilment</h2>
              <Button variant="admin" size="sm" onClick={() => save.mutate()} loading={save.isPending}>
                <Save className="h-3.5 w-3.5" /> Save order
              </Button>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <AdminField label="Order status" htmlFor="order-status">
                <AdminSelect id="order-status" value={status} onChange={(event) => setStatus(event.target.value)}>
                  {ORDER_STATUSES.map((option) => (
                    <option key={option} value={option}>
                      {option.replace(/_/g, " ")}
                    </option>
                  ))}
                </AdminSelect>
              </AdminField>
              <AdminField
                label="Payment status"
                htmlFor="order-payment"
                hint="Marking paid also stamps the payment date."
              >
                <AdminSelect
                  id="order-payment"
                  value={paymentStatus}
                  onChange={(event) => setPaymentStatus(event.target.value)}
                >
                  {PAYMENT_STATUSES.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </AdminSelect>
              </AdminField>
              <AdminField label="Internal notes" htmlFor="order-notes" className="sm:col-span-2">
                <AdminTextarea
                  id="order-notes"
                  value={notes}
                  onChange={(event) => setNotes(event.target.value)}
                  rows={3}
                  placeholder="Private notes — not shown to the customer."
                />
              </AdminField>
            </div>
          </AdminPanel>
        </div>

        <div className="space-y-5 no-print">
          <AdminPanel>
            <h2 className="text-sm font-semibold text-admin-text">Customer</h2>
            <div className="mt-3 space-y-1 text-sm">
              <p className="text-admin-text">{order.customer_name}</p>
              <p className="text-xs text-admin-muted">{order.email}</p>
              <p className="text-xs text-admin-muted">{order.phone}</p>
            </div>
            {order.user ? (
              <Link
                href={`/admin/customers/${order.user.id}`}
                className="mt-4 inline-flex text-xs font-medium text-admin-accent hover:underline"
              >
                View customer profile →
              </Link>
            ) : (
              <p className="mt-4 text-[11px] uppercase tracking-[0.12em] text-admin-muted">Guest checkout</p>
            )}
            {order.notes ? (
              <div className="mt-4 rounded-md bg-admin-soft p-3">
                <p className="text-[10px] uppercase tracking-[0.14em] text-admin-muted">Customer note</p>
                <p className="mt-1 text-xs leading-relaxed text-admin-text">{order.notes}</p>
              </div>
            ) : null}
          </AdminPanel>

          <AdminPanel>
            <h2 className="text-sm font-semibold text-admin-text">Delivery</h2>
            {shipping ? (
              <address className="mt-3 space-y-0.5 text-sm not-italic text-admin-text">
                <p>{shipping.full_name}</p>
                <p className="text-xs text-admin-muted">{shipping.phone}</p>
                <p className="text-xs text-admin-muted">{shipping.line1}</p>
                {shipping.line2 ? <p className="text-xs text-admin-muted">{shipping.line2}</p> : null}
                <p className="text-xs text-admin-muted">
                  {[shipping.city, shipping.area, shipping.country].filter(Boolean).join(", ")}
                </p>
                {shipping.instructions ? (
                  <p className="mt-2 text-xs italic text-admin-muted">“{shipping.instructions}”</p>
                ) : null}
              </address>
            ) : (
              <p className="mt-3 text-xs text-admin-muted">No delivery address recorded.</p>
            )}
          </AdminPanel>

          <AdminPanel>
            <h2 className="text-sm font-semibold text-admin-text">Payment</h2>
            <dl className="mt-3 space-y-2 text-xs">
              <div className="flex justify-between">
                <dt className="text-admin-muted">Method</dt>
                <dd className="uppercase tracking-[0.1em] text-admin-text">{order.payment_method}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-admin-muted">Status</dt>
                <dd>
                  <StatusBadge status={order.payment_status} />
                </dd>
              </div>
              {(order.payments ?? []).map((payment) => (
                <div key={payment.id} className="flex justify-between border-t border-admin-line pt-2">
                  <dt className="text-admin-muted">{payment.currency}</dt>
                  <dd className="text-admin-text">
                    {formatMoney(payment.amount)}
                    {payment.paid_at ? (
                      <span className="block text-[10px] text-admin-muted">{formatDateTime(payment.paid_at)}</span>
                    ) : null}
                  </dd>
                </div>
              ))}
            </dl>
          </AdminPanel>
        </div>
      </div>

      {/* Printable invoice */}
      <section id="admin-invoice" className="hidden print:block">
        <div className="mx-auto max-w-3xl p-8 text-[#111]">
          <div className="flex items-start justify-between border-b border-[#ddd] pb-6">
            <div>
              <p className="text-2xl tracking-[0.3em]">MUSE</p>
              <p className="mt-1 text-xs">Lingerie, sleepwear & considered clothing · Beirut, Lebanon</p>
            </div>
            <div className="text-right text-xs">
              <p className="text-base font-semibold">Invoice {order.order_number}</p>
              <p>{formatDateTime(order.created_at)}</p>
              <p>Payment: {order.payment_method.toUpperCase()}</p>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-6 text-xs">
            <div>
              <p className="mb-1 font-semibold uppercase tracking-wider">Billed to</p>
              <p>{order.customer_name}</p>
              <p>{order.email}</p>
              <p>{order.phone}</p>
            </div>
            {shipping ? (
              <div>
                <p className="mb-1 font-semibold uppercase tracking-wider">Ship to</p>
                <p>{shipping.full_name}</p>
                <p>{shipping.line1}</p>
                {shipping.line2 ? <p>{shipping.line2}</p> : null}
                <p>{[shipping.city, shipping.area, shipping.country].filter(Boolean).join(", ")}</p>
              </div>
            ) : null}
          </div>

          <table className="mt-6 w-full border-collapse text-xs">
            <thead>
              <tr className="border-b border-[#ddd] text-left">
                <th className="py-2">Piece</th>
                <th className="py-2">SKU</th>
                <th className="py-2 text-right">Unit</th>
                <th className="py-2 text-right">Qty</th>
                <th className="py-2 text-right">Total</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr key={item.id} className="border-b border-[#eee]">
                  <td className="py-2">
                    {item.product_name}
                    {item.variant_label ? ` · ${item.variant_label}` : ""}
                  </td>
                  <td className="py-2">{item.sku ?? "—"}</td>
                  <td className="py-2 text-right">{formatMoney(item.unit_price)}</td>
                  <td className="py-2 text-right">{item.quantity}</td>
                  <td className="py-2 text-right">{formatMoney(item.total)}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="mt-4 ml-auto w-64 space-y-1 text-xs">
            <div className="flex justify-between">
              <span>Subtotal</span>
              <span>{formatMoney(order.subtotal)}</span>
            </div>
            {Number(order.discount) > 0 ? (
              <div className="flex justify-between">
                <span>Discount</span>
                <span>−{formatMoney(order.discount)}</span>
              </div>
            ) : null}
            <div className="flex justify-between">
              <span>Shipping</span>
              <span>{formatMoney(order.shipping_fee)}</span>
            </div>
            {Number(order.tax) > 0 ? (
              <div className="flex justify-between">
                <span>Tax</span>
                <span>{formatMoney(order.tax)}</span>
              </div>
            ) : null}
            <div className="flex justify-between border-t border-[#ddd] pt-2 text-sm font-semibold">
              <span>Total</span>
              <span>{formatMoney(order.total)}</span>
            </div>
          </div>

          <p className="mt-10 border-t border-[#ddd] pt-4 text-center text-[10px]">
            Thank you for shopping with MUSE. For any question, reply to your confirmation email.
          </p>
        </div>
      </section>

      <AdminConfirm
        open={confirmCancel}
        onOpenChange={(open) => (!open ? setConfirmCancel(false) : null)}
        title="Cancel this order?"
        description="Stock will be returned to inventory and the order marked cancelled. This cannot be undone."
        confirmLabel="Cancel order"
        loading={cancel.isPending}
        onConfirm={() => cancel.mutate()}
      />
    </div>
  );
}

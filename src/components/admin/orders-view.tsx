"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Download, Eye, Search } from "lucide-react";
import { toast } from "sonner";
import { downloadWithAuth } from "@/lib/api";
import { useAdminList, useDebouncedValue } from "@/lib/admin";
import type { Order } from "@/lib/types";
import { formatDate, formatMoney } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/badge";
import { AdminField } from "@/components/ui/form";
import { AdminPageHeader, AdminPanel, Table, TableWrap, TBody, TD, TH, THead, TR } from "@/components/ui/table";
import {
  AdminEmpty,
  AdminError,
  AdminInput,
  AdminPagination,
  AdminSearch,
  AdminSelect,
  AdminTableSkeleton,
  AdminToolbar,
} from "./admin-ui";

const ORDER_STATUSES = ["pending", "confirmed", "processing", "shipped", "delivered", "cancelled", "returned"];
const PAYMENT_STATUSES = ["unpaid", "paid", "refunded", "failed"];

export function OrdersView() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [paymentStatus, setPaymentStatus] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [exporting, setExporting] = useState(false);
  const debouncedSearch = useDebouncedValue(search);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("status") && ORDER_STATUSES.includes(params.get("status") as string)) {
      setStatus(params.get("status") as string);
    }
  }, []);

  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, status, paymentStatus, from, to]);

  const params = useMemo(
    () => ({
      page,
      search: debouncedSearch || undefined,
      status: status || undefined,
      payment_status: paymentStatus || undefined,
      from: from || undefined,
      to: to || undefined,
    }),
    [page, debouncedSearch, status, paymentStatus, from, to],
  );

  const ordersQuery = useAdminList<Order>("orders", "/admin/orders", params);
  const orders = ordersQuery.data?.data ?? [];
  const meta = ordersQuery.data?.meta;

  async function handleExport() {
    setExporting(true);
    try {
      await downloadWithAuth(
        `/admin/orders/export${status ? `?status=${encodeURIComponent(status)}` : ""}`,
        `muse-orders-${new Date().toISOString().slice(0, 10)}.csv`,
      );
      toast.success("Export ready.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Export failed.");
    } finally {
      setExporting(false);
    }
  }

  return (
    <div className="space-y-5">
      <AdminPageHeader
        eyebrow="Sales"
        title="Orders"
        description="Every order, from pending to delivered — with the details you need to fulfil."
        action={
          <Button variant="adminOutline" size="sm" onClick={handleExport} loading={exporting}>
            <Download className="h-3.5 w-3.5" /> Export CSV
          </Button>
        }
      />

      <AdminPanel className="space-y-4 p-4 sm:p-5">
        <AdminToolbar>
          <AdminSearch
            value={search}
            onChange={setSearch}
            placeholder="Order number, name, email or phone…"
            className="w-full sm:w-80"
          />
          <AdminSelect
            value={status}
            onChange={(event) => setStatus(event.target.value)}
            className="w-full sm:w-40"
            aria-label="Filter by status"
          >
            <option value="">Any status</option>
            {ORDER_STATUSES.map((option) => (
              <option key={option} value={option}>
                {option.replace(/_/g, " ")}
              </option>
            ))}
          </AdminSelect>
          <AdminSelect
            value={paymentStatus}
            onChange={(event) => setPaymentStatus(event.target.value)}
            className="w-full sm:w-40"
            aria-label="Filter by payment"
          >
            <option value="">Any payment</option>
            {PAYMENT_STATUSES.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </AdminSelect>
          <div className="flex items-center gap-2">
            <AdminField label="From" htmlFor="orders-from">
              <AdminInput
                id="orders-from"
                type="date"
                value={from}
                onChange={(event) => setFrom(event.target.value)}
                className="h-10"
              />
            </AdminField>
            <AdminField label="To" htmlFor="orders-to">
              <AdminInput
                id="orders-to"
                type="date"
                value={to}
                onChange={(event) => setTo(event.target.value)}
                className="h-10"
              />
            </AdminField>
          </div>
          <span className="text-xs text-admin-muted sm:ml-auto">
            {meta ? `${meta.total} orders` : ordersQuery.isLoading ? "Loading…" : ""}
          </span>
        </AdminToolbar>

        {ordersQuery.isError ? (
          <AdminError message="We could not load orders." onRetry={() => void ordersQuery.refetch()} />
        ) : ordersQuery.isLoading ? (
          <AdminTableSkeleton rows={8} cols={6} />
        ) : orders.length === 0 ? (
          <AdminEmpty
            title="No orders match"
            description="Try clearing the filters or widening the date range."
            action={
              <Button
                variant="adminOutline"
                size="sm"
                onClick={() => {
                  setSearch("");
                  setStatus("");
                  setPaymentStatus("");
                  setFrom("");
                  setTo("");
                }}
              >
                <Search className="h-3.5 w-3.5" /> Clear filters
              </Button>
            }
          />
        ) : (
          <TableWrap>
            <Table>
              <THead>
                <TR className="hover:bg-transparent">
                  <TH>Order</TH>
                  <TH>Customer</TH>
                  <TH>Date</TH>
                  <TH>Items</TH>
                  <TH>Payment</TH>
                  <TH>Status</TH>
                  <TH className="text-right">Total</TH>
                  <TH className="text-right">View</TH>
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
                    <TD>
                      <span className="block text-sm text-admin-text">{order.customer_name}</span>
                      <span className="block text-[11px] text-admin-muted">{order.phone}</span>
                    </TD>
                    <TD className="whitespace-nowrap text-xs text-admin-muted">{formatDate(order.created_at)}</TD>
                    <TD className="text-xs text-admin-muted">{order.items_count ?? order.items?.length ?? 0}</TD>
                    <TD>
                      <div className="flex flex-col gap-1">
                        <StatusBadge status={order.payment_status} />
                        <span className="text-[10px] uppercase tracking-[0.1em] text-admin-muted">
                          {order.payment_method}
                        </span>
                      </div>
                    </TD>
                    <TD>
                      <StatusBadge status={order.status} />
                    </TD>
                    <TD className="whitespace-nowrap text-right text-sm font-medium text-admin-text">
                      {formatMoney(order.total)}
                    </TD>
                    <TD>
                      <div className="flex justify-end">
                        <Button asChild variant="adminGhost" size="iconSm" aria-label="View order">
                          <Link href={`/admin/orders/${order.order_number}`}>
                            <Eye className="h-3.5 w-3.5" />
                          </Link>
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
    </div>
  );
}

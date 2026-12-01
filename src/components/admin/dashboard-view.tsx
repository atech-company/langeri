"use client";

import Link from "next/link";
import {
  AlertTriangle,
  ArrowUpRight,
  BadgeDollarSign,
  Package,
  ShoppingBag,
  Sparkles,
  Users,
} from "lucide-react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { DashboardData } from "@/lib/types";
import { useAdminItem } from "@/lib/admin";
import { AdminEmpty, AdminError, AdminStatCard } from "./admin-ui";
import { AdminPageHeader, AdminPanel, Table, TableWrap, TBody, TD, TH, THead, TR } from "@/components/ui/table";
import { StatusBadge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/misc";
import { formatDate, formatMoney } from "@/lib/utils";

const statusTone: Record<string, string> = {
  pending: "bg-warning",
  confirmed: "bg-blue-500",
  processing: "bg-blue-600",
  shipped: "bg-champagne",
  delivered: "bg-success",
  cancelled: "bg-danger",
  returned: "bg-stone",
};

export function DashboardView() {
  const { data, isLoading, isError, refetch } = useAdminItem<DashboardData>("dashboard", "/admin/dashboard");
  const dashboard = data?.data;

  const stats = dashboard?.stats;
  const orders = dashboard?.recent_orders ?? [];
  const series = dashboard?.sales_series ?? [];
  const bestSelling = dashboard?.best_selling ?? [];
  const lowStock = dashboard?.low_stock_products ?? [];
  const breakdown = dashboard?.status_breakdown ?? [];
  const statusTotal = breakdown.reduce((sum, item) => sum + item.count, 0);

  return (
    <div className="space-y-6">
      <AdminPageHeader
        eyebrow="Overview"
        title="Good to see you."
        description="A live read on revenue, orders and the pieces moving fastest this season."
        action={
          <>
            <Link
              href="/admin/orders?status=pending"
              className="inline-flex h-10 items-center gap-2 rounded-md border border-admin-line px-4 text-xs font-medium text-admin-text transition-colors hover:bg-admin-soft"
            >
              <ShoppingBag className="h-4 w-4" /> Pending orders
            </Link>
            <Link
              href="/admin/products/new"
              className="inline-flex h-10 items-center gap-2 rounded-md bg-admin-accent px-4 text-xs font-medium text-admin-panel transition-opacity hover:opacity-90"
            >
              <Sparkles className="h-4 w-4" /> New product
            </Link>
          </>
        }
      />

      {isError ? (
        <AdminPanel>
          <AdminError message="We could not load the dashboard." onRetry={() => void refetch()} />
        </AdminPanel>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <AdminStatCard
          label="Revenue"
          value={formatMoney(stats?.revenue ?? 0)}
          hint={`${stats?.completed_orders ?? 0} completed orders`}
          icon={BadgeDollarSign}
          loading={isLoading}
        />
        <AdminStatCard
          label="Orders"
          value={(stats?.orders ?? 0).toLocaleString()}
          hint={
            <span className="inline-flex items-center gap-1 text-warning">
              <AlertTriangle className="h-3 w-3" /> {stats?.pending_orders ?? 0} awaiting action
            </span>
          }
          icon={ShoppingBag}
          loading={isLoading}
        />
        <AdminStatCard
          label="Customers"
          value={(stats?.customers ?? 0).toLocaleString()}
          hint="Registered clientele"
          icon={Users}
          loading={isLoading}
        />
        <AdminStatCard
          label="Catalogue"
          value={(stats?.products ?? 0).toLocaleString()}
          hint={
            <span className="inline-flex items-center gap-1">
              <span className="text-danger">{stats?.out_of_stock ?? 0} out</span>
              <span className="text-admin-muted">·</span>
              <span className="text-warning">{stats?.low_stock ?? 0} low</span>
            </span>
          }
          icon={Package}
          loading={isLoading}
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <AdminPanel className="lg:col-span-2">
          <div className="mb-5 flex items-start justify-between gap-3">
            <div>
              <h2 className="text-sm font-semibold text-admin-text">Revenue, last 12 months</h2>
              <p className="mt-0.5 text-xs text-admin-muted">Excludes cancelled and returned orders.</p>
            </div>
            <span className="rounded-full bg-admin-soft px-2.5 py-1 text-[10px] uppercase tracking-[0.14em] text-admin-muted">
              USD
            </span>
          </div>
          {isLoading ? (
            <Skeleton className="h-64 w-full rounded-md bg-admin-soft" />
          ) : (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={series} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
                  <defs>
                    <linearGradient id="revenueFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#c6a878" stopOpacity={0.45} />
                      <stop offset="100%" stopColor="#c6a878" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid stroke="var(--admin-line)" strokeDasharray="3 4" vertical={false} />
                  <XAxis
                    dataKey="month"
                    tick={{ fontSize: 11, fill: "var(--admin-muted)" }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fontSize: 11, fill: "var(--admin-muted)" }}
                    axisLine={false}
                    tickLine={false}
                    width={64}
                    tickFormatter={(value) => `$${Number(value).toLocaleString("en-US")}`}
                  />
                  <Tooltip
                    contentStyle={{
                      background: "var(--admin-panel)",
                      border: "1px solid var(--admin-line)",
                      borderRadius: 8,
                      fontSize: 12,
                      color: "var(--admin-text)",
                    }}
                    labelStyle={{ color: "var(--admin-muted)" }}
                    formatter={(value) => [formatMoney(Number(value)), "Revenue"]}
                  />
                  <Area
                    type="monotone"
                    dataKey="revenue"
                    stroke="#b08d55"
                    strokeWidth={1.8}
                    fill="url(#revenueFill)"
                    activeDot={{ r: 4 }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </AdminPanel>

        <AdminPanel>
          <h2 className="text-sm font-semibold text-admin-text">Order pipeline</h2>
          <p className="mt-0.5 text-xs text-admin-muted">Where every order currently sits.</p>

          {isLoading ? (
            <div className="mt-5 space-y-3">
              {Array.from({ length: 5 }).map((_, index) => (
                <Skeleton key={index} className="h-8 w-full rounded bg-admin-soft" />
              ))}
            </div>
          ) : breakdown.length === 0 ? (
            <AdminEmpty title="No orders yet" description="New orders will appear here the moment they land." />
          ) : (
            <ul className="mt-5 space-y-4">
              {breakdown.map((item) => {
                const share = statusTotal ? Math.round((item.count / statusTotal) * 100) : 0;
                return (
                  <li key={item.status}>
                    <div className="flex items-center justify-between text-xs">
                      <span className="capitalize text-admin-text">{item.status.replace(/_/g, " ")}</span>
                      <span className="text-admin-muted">
                        {item.count} · {share}%
                      </span>
                    </div>
                    <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-admin-soft">
                      <div
                        className={`h-full rounded-full ${statusTone[item.status] ?? "bg-stone"}`}
                        style={{ width: `${Math.max(share, 2)}%` }}
                      />
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </AdminPanel>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <AdminPanel className="p-0 lg:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
            <div>
              <h2 className="text-sm font-semibold text-admin-text">Recent orders</h2>
              <p className="mt-0.5 text-xs text-admin-muted">The last eight orders placed.</p>
            </div>
            <Link
              href="/admin/orders"
              className="inline-flex items-center gap-1 text-xs font-medium text-admin-accent hover:underline"
            >
              View all <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {isLoading ? (
            <div className="space-y-2 px-5 pb-5">
              {Array.from({ length: 5 }).map((_, index) => (
                <Skeleton key={index} className="h-10 w-full rounded bg-admin-soft" />
              ))}
            </div>
          ) : orders.length === 0 ? (
            <AdminEmpty title="No orders yet" description="Your first order will show up here." />
          ) : (
            <TableWrap className="rounded-none border-0 border-t border-admin-line">
              <Table>
                <THead>
                  <TR className="hover:bg-transparent">
                    <TH>Order</TH>
                    <TH>Customer</TH>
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
                      <TD>
                        <span className="block text-sm text-admin-text">{order.customer_name}</span>
                        <span className="block text-[11px] text-admin-muted">{order.email}</span>
                      </TD>
                      <TD className="whitespace-nowrap text-xs text-admin-muted">{formatDate(order.created_at)}</TD>
                      <TD>
                        <StatusBadge status={order.status} />
                      </TD>
                      <TD className="text-right font-medium">{formatMoney(order.total)}</TD>
                    </TR>
                  ))}
                </TBody>
              </Table>
            </TableWrap>
          )}
        </AdminPanel>

        <div className="space-y-4">
          <AdminPanel>
            <h2 className="text-sm font-semibold text-admin-text">Best sellers</h2>
            <p className="mt-0.5 text-xs text-admin-muted">By units sold, all time.</p>
            {isLoading ? (
              <div className="mt-4 space-y-2">
                {Array.from({ length: 4 }).map((_, index) => (
                  <Skeleton key={index} className="h-8 w-full rounded bg-admin-soft" />
                ))}
              </div>
            ) : bestSelling.length === 0 ? (
              <p className="mt-4 text-xs text-admin-muted">Sales data will appear after the first order.</p>
            ) : (
              <ol className="mt-4 space-y-3">
                {bestSelling.map((item, index) => (
                  <li key={`${item.product_id}-${index}`} className="flex items-center gap-3">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-admin-soft text-[10px] text-admin-muted">
                      {index + 1}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-medium text-admin-text">{item.product_name}</p>
                      <p className="text-[11px] text-admin-muted">{item.sold} sold</p>
                    </div>
                    <span className="text-xs text-admin-muted">{formatMoney(item.revenue)}</span>
                  </li>
                ))}
              </ol>
            )}
          </AdminPanel>

          <AdminPanel>
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-admin-text">Low stock</h2>
              <Link href="/admin/inventory?filter=low" className="text-[11px] text-admin-accent hover:underline">
                Manage
              </Link>
            </div>
            {isLoading ? (
              <div className="mt-4 space-y-2">
                {Array.from({ length: 3 }).map((_, index) => (
                  <Skeleton key={index} className="h-8 w-full rounded bg-admin-soft" />
                ))}
              </div>
            ) : lowStock.length === 0 ? (
              <p className="mt-4 text-xs text-admin-muted">Everything is comfortably in stock.</p>
            ) : (
              <ul className="mt-4 space-y-3">
                {lowStock.map((variant) => (
                  <li key={variant.id} className="flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="truncate text-xs font-medium text-admin-text">{variant.product?.name}</p>
                      <p className="text-[11px] text-admin-muted">{variant.sku}</p>
                    </div>
                    <span
                      className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-medium ${
                        variant.stock <= 0 ? "bg-danger/10 text-danger" : "bg-warning/10 text-warning"
                      }`}
                    >
                      {variant.stock <= 0 ? "Out" : `${variant.stock} left`}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </AdminPanel>
        </div>
      </div>
    </div>
  );
}

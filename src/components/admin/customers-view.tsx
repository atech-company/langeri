"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Eye } from "lucide-react";
import { useAdminList, useDebouncedValue } from "@/lib/admin";
import type { StoreUser } from "@/lib/types";
import { formatDate, formatMoney, initials } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { AdminPageHeader, AdminPanel, Table, TableWrap, TBody, TD, TH, THead, TR } from "@/components/ui/table";
import {
  AdminEmpty,
  AdminError,
  AdminPagination,
  AdminSearch,
  AdminSelect,
  AdminTableSkeleton,
  AdminToolbar,
} from "./admin-ui";

type CustomerRow = StoreUser & { orders_count?: number; total_spent?: string | number; is_active?: boolean };

export function CustomersView() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const debouncedSearch = useDebouncedValue(search);

  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, status]);

  const params = useMemo(
    () => ({ page, search: debouncedSearch || undefined, status: status || undefined }),
    [page, debouncedSearch, status],
  );

  const customersQuery = useAdminList<CustomerRow>("customers", "/admin/customers", params);
  const customers = customersQuery.data?.data ?? [];
  const meta = customersQuery.data?.meta;

  return (
    <div className="space-y-5">
      <AdminPageHeader
        eyebrow="Sales"
        title="Customers"
        description="The clientele of the house — orders, spend and saved addresses."
      />

      <AdminPanel className="space-y-4 p-4 sm:p-5">
        <AdminToolbar>
          <AdminSearch
            value={search}
            onChange={setSearch}
            placeholder="Name, email or phone…"
            className="w-full sm:w-80"
          />
          <AdminSelect
            value={status}
            onChange={(event) => setStatus(event.target.value)}
            className="w-full sm:w-40"
            aria-label="Filter by account status"
          >
            <option value="">Any status</option>
            <option value="active">Active</option>
            <option value="inactive">Disabled</option>
          </AdminSelect>
          <span className="text-xs text-admin-muted sm:ml-auto">
            {meta ? `${meta.total} customers` : customersQuery.isLoading ? "Loading…" : ""}
          </span>
        </AdminToolbar>

        {customersQuery.isError ? (
          <AdminError message="We could not load customers." onRetry={() => void customersQuery.refetch()} />
        ) : customersQuery.isLoading ? (
          <AdminTableSkeleton rows={7} cols={6} />
        ) : customers.length === 0 ? (
          <AdminEmpty title="No customers match" description="Try a different search term or status." />
        ) : (
          <TableWrap>
            <Table>
              <THead>
                <TR className="hover:bg-transparent">
                  <TH>Customer</TH>
                  <TH>Phone</TH>
                  <TH>Orders</TH>
                  <TH className="text-right">Total spent</TH>
                  <TH>Joined</TH>
                  <TH>Status</TH>
                  <TH className="text-right">View</TH>
                </TR>
              </THead>
              <TBody>
                {customers.map((customer) => (
                  <TR key={customer.id}>
                    <TD>
                      <div className="flex items-center gap-3">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-admin-soft text-[11px] font-medium text-admin-muted">
                          {initials(customer.name)}
                        </span>
                        <div className="min-w-0">
                          <Link
                            href={`/admin/customers/${customer.id}`}
                            className="block truncate text-sm font-medium text-admin-text hover:underline"
                          >
                            {customer.name}
                          </Link>
                          <span className="block truncate text-[11px] text-admin-muted">{customer.email}</span>
                        </div>
                      </div>
                    </TD>
                    <TD className="whitespace-nowrap text-xs text-admin-muted">{customer.phone ?? "—"}</TD>
                    <TD className="text-xs text-admin-muted">{customer.orders_count ?? 0}</TD>
                    <TD className="whitespace-nowrap text-right text-sm text-admin-text">
                      {formatMoney(customer.total_spent ?? 0)}
                    </TD>
                    <TD className="whitespace-nowrap text-xs text-admin-muted">{formatDate(customer.created_at)}</TD>
                    <TD>
                      <Badge variant={customer.is_active === false ? "neutral" : "success"}>
                        {customer.is_active === false ? "Disabled" : "Active"}
                      </Badge>
                    </TD>
                    <TD>
                      <div className="flex justify-end">
                        <Button asChild variant="adminGhost" size="iconSm" aria-label="View customer">
                          <Link href={`/admin/customers/${customer.id}`}>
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

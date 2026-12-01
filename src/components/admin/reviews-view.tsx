"use client";

import { useMemo, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Check, Star, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { admin } from "@/lib/api";
import { useAdminList, useRefreshAdmin } from "@/lib/admin";
import type { Review } from "@/lib/types";
import { cn, formatDate } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { AdminPageHeader, AdminPanel, Table, TableWrap, TBody, TD, TH, THead, TR } from "@/components/ui/table";
import {
  AdminConfirm,
  AdminEmpty,
  AdminError,
  AdminPagination,
  AdminTableSkeleton,
} from "./admin-ui";

type Filter = "all" | "pending" | "approved";

export function ReviewsView() {
  const [filter, setFilter] = useState<Filter>("pending");
  const [page, setPage] = useState(1);
  const [confirm, setConfirm] = useState<Review | null>(null);
  const refresh = useRefreshAdmin();

  const params = useMemo(
    () => ({ page, status: filter === "pending" ? "pending" : undefined }),
    [page, filter],
  );

  const reviewsQuery = useAdminList<Review>("reviews", "/admin/reviews", params);
  const reviews = useMemo(() => reviewsQuery.data?.data ?? [], [reviewsQuery.data]);
  const meta = reviewsQuery.data?.meta;

  const visible = useMemo(() => {
    if (filter === "all") return reviews;
    if (filter === "approved") return reviews.filter((review) => review.is_approved);
    return reviews.filter((review) => !review.is_approved);
  }, [reviews, filter]);

  function changeFilter(next: Filter) {
    setFilter(next);
    setPage(1);
  }

  const moderate = useMutation({
    mutationFn: (payload: { id: number; approved: boolean }) =>
      admin.put<Review>(`/admin/reviews/${payload.id}`, { is_approved: payload.approved }),
    onSuccess: (result) => {
      toast.success(result.message);
      void refresh("reviews");
    },
    onError: (error: Error) => toast.error(error.message),
  });

  const remove = useMutation({
    mutationFn: (id: number) => admin.delete(`/admin/reviews/${id}`),
    onSuccess: (result) => {
      toast.success(result.message);
      setConfirm(null);
      void refresh("reviews");
    },
    onError: (error: Error) => toast.error(error.message),
  });

  const tabs: { key: Filter; label: string }[] = [
    { key: "pending", label: "Pending" },
    { key: "approved", label: "Approved" },
    { key: "all", label: "All" },
  ];

  return (
    <div className="space-y-5">
      <AdminPageHeader
        eyebrow="Content"
        title="Reviews"
        description="Moderate the words clients leave behind. Approved reviews appear on product pages."
      />

      <div className="flex w-fit gap-1 rounded-md border border-admin-line bg-admin-panel p-1">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => changeFilter(tab.key)}
            className={cn(
              "rounded px-3 py-1.5 text-xs transition-colors",
              filter === tab.key ? "bg-admin-soft font-medium text-admin-text" : "text-admin-muted hover:text-admin-text",
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <AdminPanel className="p-0">
        {reviewsQuery.isError ? (
          <AdminError message="We could not load reviews." onRetry={() => void reviewsQuery.refetch()} />
        ) : reviewsQuery.isLoading ? (
          <AdminTableSkeleton rows={6} cols={5} />
        ) : visible.length === 0 ? (
          <AdminEmpty
            title={filter === "pending" ? "Nothing to moderate" : "No reviews here yet"}
            description={
              filter === "pending"
                ? "New reviews will wait here until you approve them."
                : "Reviews will appear once clients share their thoughts."
            }
          />
        ) : (
          <TableWrap className="rounded-none border-0">
            <Table>
              <THead>
                <TR className="hover:bg-transparent">
                  <TH>Reviewer</TH>
                  <TH>Product</TH>
                  <TH>Rating</TH>
                  <TH className="w-1/3">Comment</TH>
                  <TH>Date</TH>
                  <TH>Status</TH>
                  <TH className="text-right">Actions</TH>
                </TR>
              </THead>
              <TBody>
                {visible.map((review) => (
                  <TR key={review.id}>
                    <TD>
                      <span className="block text-sm text-admin-text">{review.name}</span>
                      <span className="block text-[11px] text-admin-muted">#{review.id}</span>
                    </TD>
                    <TD className="max-w-40">
                      <span className="block truncate text-xs text-admin-text">{review.product?.name ?? "—"}</span>
                    </TD>
                    <TD>
                      <span className="flex items-center gap-0.5">
                        {Array.from({ length: 5 }).map((_, index) => (
                          <Star
                            key={index}
                            className={cn(
                              "h-3 w-3",
                              index < review.rating ? "text-champagne" : "text-admin-line",
                            )}
                            fill={index < review.rating ? "currentColor" : "none"}
                          />
                        ))}
                      </span>
                    </TD>
                    <TD>
                      <p className="max-w-md text-xs leading-relaxed text-admin-muted">{review.comment ?? "—"}</p>
                    </TD>
                    <TD className="whitespace-nowrap text-xs text-admin-muted">{formatDate(review.created_at)}</TD>
                    <TD>
                      <Badge variant={review.is_approved ? "success" : "warning"}>
                        {review.is_approved ? "Approved" : "Pending"}
                      </Badge>
                    </TD>
                    <TD>
                      <div className="flex items-center justify-end gap-1">
                        {review.is_approved ? (
                          <Button
                            variant="adminGhost"
                            size="iconSm"
                            aria-label="Hide review"
                            disabled={moderate.isPending}
                            onClick={() => moderate.mutate({ id: review.id, approved: false })}
                          >
                            <X className="h-3.5 w-3.5" />
                          </Button>
                        ) : (
                          <Button
                            variant="adminGhost"
                            size="iconSm"
                            aria-label="Approve review"
                            disabled={moderate.isPending}
                            onClick={() => moderate.mutate({ id: review.id, approved: true })}
                          >
                            <Check className="h-3.5 w-3.5" />
                          </Button>
                        )}
                        <Button
                          variant="adminGhost"
                          size="iconSm"
                          className="text-danger hover:bg-danger/10 hover:text-danger"
                          aria-label="Delete review"
                          onClick={() => setConfirm(review)}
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

        <div className="p-4">
          <AdminPagination
            page={meta?.current_page ?? 1}
            lastPage={meta?.last_page ?? 1}
            total={meta?.total}
            onChange={setPage}
          />
        </div>
      </AdminPanel>

      <AdminConfirm
        open={Boolean(confirm)}
        onOpenChange={(open) => (!open ? setConfirm(null) : null)}
        title="Delete review?"
        description="The review will be permanently removed from the product page."
        confirmLabel="Delete review"
        loading={remove.isPending}
        onConfirm={() => (confirm ? remove.mutate(confirm.id) : null)}
      />
    </div>
  );
}

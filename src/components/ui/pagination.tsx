"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

export function Pagination({
  page,
  lastPage,
  onChange,
  className,
}: {
  page: number;
  lastPage: number;
  onChange: (page: number) => void;
  className?: string;
}) {
  if (lastPage <= 1) return null;

  const pages = Array.from({ length: lastPage }, (_, index) => index + 1).filter(
    (candidate) =>
      candidate === 1 ||
      candidate === lastPage ||
      Math.abs(candidate - page) <= 1,
  );

  return (
    <nav className={cn("flex items-center justify-center gap-1.5", className)} aria-label="Pagination">
      <button
        type="button"
        onClick={() => onChange(Math.max(1, page - 1))}
        disabled={page === 1}
        className="flex h-9 w-9 items-center justify-center border border-line text-stone transition-colors hover:border-ink hover:text-ink disabled:opacity-30"
        aria-label="Previous page"
      >
        <ChevronLeft className="h-4 w-4" />
      </button>

      {pages.map((candidate, index) => {
        const previous = pages[index - 1];
        const showGap = previous && candidate - previous > 1;

        return (
          <span key={candidate} className="flex items-center gap-1.5">
            {showGap ? <span className="px-1 text-xs text-stone">…</span> : null}
            <button
              type="button"
              onClick={() => onChange(candidate)}
              aria-current={candidate === page ? "page" : undefined}
              className={cn(
                "flex h-9 min-w-9 items-center justify-center border px-2 text-xs transition-colors",
                candidate === page
                  ? "border-ink bg-ink text-cream"
                  : "border-line text-stone hover:border-ink hover:text-ink",
              )}
            >
              {candidate}
            </button>
          </span>
        );
      })}

      <button
        type="button"
        onClick={() => onChange(Math.min(lastPage, page + 1))}
        disabled={page === lastPage}
        className="flex h-9 w-9 items-center justify-center border border-line text-stone transition-colors hover:border-ink hover:text-ink disabled:opacity-30"
        aria-label="Next page"
      >
        <ChevronRight className="h-4 w-4" />
      </button>
    </nav>
  );
}

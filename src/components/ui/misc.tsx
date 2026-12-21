"use client";

import * as React from "react";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { useLocale } from "@/lib/i18n/locale-provider";

export function Skeleton({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("animate-pulse bg-sand/80", className)} {...props} />;
}

export function Spinner({ className }: { className?: string }) {
  return <Loader2 className={cn("h-5 w-5 animate-spin text-stone", className)} />;
}

export function Separator({ className }: { className?: string }) {
  return <div className={cn("h-px w-full bg-line", className)} />;
}

export function EmptyState({
  title,
  description,
  action,
  className,
}: {
  title: string;
  description?: string;
  action?: React.ReactNode;
  className?: string;
}) {
  const { l } = useLocale();
  return (
    <div className={cn("flex flex-col items-center justify-center px-6 py-20 text-center", className)}>
      <span className="mb-4 h-px w-10 bg-champagne" />
      <h3 className="font-serif text-2xl text-ink">{l(title)}</h3>
      {description ? <p className="mt-2 max-w-sm text-sm leading-relaxed text-stone">{l(description)}</p> : null}
      {action ? <div className="mt-6">{action}</div> : null}
    </div>
  );
}

export function ErrorState({ message, onRetry }: { message?: string; onRetry?: () => void }) {
  const { l } = useLocale();
  return (
    <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
      <p className="font-serif text-xl text-ink">{l("Something interrupted us.")}</p>
      <p className="mt-2 max-w-sm text-sm text-stone">{l(message ?? "Please try again in a moment.")}</p>
      {onRetry ? (
        <button
          onClick={onRetry}
          className="mt-5 text-[11px] uppercase tracking-[0.18em] underline underline-offset-4 hover:text-gold"
        >
          {l("Try again")}
        </button>
      ) : null}
    </div>
  );
}

export function PageHeader({
  eyebrow,
  title,
  description,
  action,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  action?: React.ReactNode;
}) {
  const { l } = useLocale();
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        {eyebrow ? <p className="eyebrow mb-2">{l(eyebrow)}</p> : null}
        <h1 className="font-serif text-3xl text-ink sm:text-4xl">{l(title)}</h1>
        {description ? <p className="mt-2 max-w-2xl text-sm leading-relaxed text-stone">{l(description)}</p> : null}
      </div>
      {action}
    </div>
  );
}

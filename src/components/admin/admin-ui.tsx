"use client";

import * as React from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import {
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  Image as ImageIcon,
  Loader2,
  RefreshCw,
  Search,
  Upload,
  X,
  type LucideIcon,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/toggle";
import { adminInputClass } from "@/components/ui/form";
import { admin as adminApi } from "@/lib/api";
import { cn, mediaUrl } from "@/lib/utils";

/* ------------------------------------------------------------------ */
/* Form controls                                                       */
/* ------------------------------------------------------------------ */

export const AdminInput = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(
  ({ className, ...props }, ref) => <input ref={ref} className={cn(adminInputClass, className)} {...props} />,
);
AdminInput.displayName = "AdminInput";

export const AdminTextarea = React.forwardRef<HTMLTextAreaElement, React.TextareaHTMLAttributes<HTMLTextAreaElement>>(
  ({ className, ...props }, ref) => (
    <textarea ref={ref} className={cn(adminInputClass, "min-h-24 py-2 leading-relaxed", className)} {...props} />
  ),
);
AdminTextarea.displayName = "AdminTextarea";

export const AdminSelect = React.forwardRef<HTMLSelectElement, React.SelectHTMLAttributes<HTMLSelectElement>>(
  ({ className, children, ...props }, ref) => (
    <select
      ref={ref}
      className={cn(
        adminInputClass,
        "appearance-none bg-[url('data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%20width%3D%2212%22%20height%3D%228%22%3E%3Cpath%20d%3D%22M1%201l5%205%205-5%22%20fill%3D%22none%22%20stroke%3D%22%23888%22%20stroke-width%3D%221.2%22/%3E%3C/svg%3E')] bg-[length:11px_7px] bg-[right_0.85rem_center] bg-no-repeat pr-8",
        className,
      )}
      {...props}
    >
      {children}
    </select>
  ),
);
AdminSelect.displayName = "AdminSelect";

export function AdminSearch({
  value,
  onChange,
  placeholder = "Search…",
  className,
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
}) {
  return (
    <div className={cn("relative", className)}>
      <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-admin-muted" />
      <input
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className={cn(adminInputClass, "pl-9")}
        aria-label={placeholder}
      />
    </div>
  );
}

export function AdminToolbar({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center", className)} {...props} />;
}

/* ------------------------------------------------------------------ */
/* Panels & stats                                                      */
/* ------------------------------------------------------------------ */

export function AdminSection({
  title,
  description,
  action,
  children,
  className,
  bodyClassName,
}: {
  title: string;
  description?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  bodyClassName?: string;
}) {
  return (
    <section className={cn("rounded-lg border border-admin-line bg-admin-panel", className)}>
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-admin-line px-5 py-3.5">
        <div>
          <h2 className="text-sm font-semibold text-admin-text">{title}</h2>
          {description ? <p className="mt-0.5 text-xs text-admin-muted">{description}</p> : null}
        </div>
        {action}
      </header>
      <div className={cn("p-5", bodyClassName)}>{children}</div>
    </section>
  );
}

export function AdminStatCard({
  label,
  value,
  hint,
  icon: Icon,
  loading,
}: {
  label: string;
  value: React.ReactNode;
  hint?: React.ReactNode;
  icon: LucideIcon;
  loading?: boolean;
}) {
  return (
    <div className="rounded-lg border border-admin-line bg-admin-panel p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[11px] uppercase tracking-[0.14em] text-admin-muted">{label}</p>
          {loading ? (
            <div className="mt-3 h-7 w-24 animate-pulse rounded bg-admin-soft" />
          ) : (
            <p className="mt-2 truncate text-2xl font-semibold tracking-tight text-admin-text">{value}</p>
          )}
          {hint ? <p className="mt-1 text-[11px] text-admin-muted">{hint}</p> : null}
        </div>
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-admin-soft text-admin-muted">
          <Icon className="h-4 w-4" strokeWidth={1.8} />
        </span>
      </div>
    </div>
  );
}

export function AdminToggleField({
  label,
  description,
  checked,
  onCheckedChange,
  className,
}: {
  label: string;
  description?: string;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  className?: string;
}) {
  return (
    <label className={cn("flex cursor-pointer items-center justify-between gap-4", className)}>
      <span>
        <span className="block text-sm text-admin-text">{label}</span>
        {description ? <span className="mt-0.5 block text-xs text-admin-muted">{description}</span> : null}
      </span>
      <Switch checked={checked} onCheckedChange={onCheckedChange} />
    </label>
  );
}

/* ------------------------------------------------------------------ */
/* Dialog                                                              */
/* ------------------------------------------------------------------ */

export function AdminModal({
  open,
  onOpenChange,
  title,
  description,
  children,
  footer,
  wide = false,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  wide?: boolean;
}) {
  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-[70] bg-black/55 backdrop-blur-[1px]" />
        <DialogPrimitive.Content
          className={cn(
            "admin-scroll fixed left-1/2 top-1/2 z-[71] max-h-[92vh] w-[calc(100vw-2rem)] -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-lg border border-admin-line bg-admin-panel p-5 text-admin-text shadow-2xl sm:p-6",
            wide ? "max-w-3xl" : "max-w-lg",
          )}
        >
          <div className="mb-5 flex items-start justify-between gap-4 pr-6">
            <div>
              <DialogPrimitive.Title className="text-base font-semibold text-admin-text">{title}</DialogPrimitive.Title>
              {description ? (
                <DialogPrimitive.Description className="mt-1 text-sm text-admin-muted">
                  {description}
                </DialogPrimitive.Description>
              ) : null}
            </div>
            <DialogPrimitive.Close
              className="absolute right-4 top-4 rounded-md p-1 text-admin-muted transition-colors hover:bg-admin-soft hover:text-admin-text"
              aria-label="Close"
            >
              <X className="h-4 w-4" />
            </DialogPrimitive.Close>
          </div>
          {children}
          {footer ? <div className="mt-6 flex flex-wrap items-center justify-end gap-2">{footer}</div> : null}
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}

export function AdminConfirm({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel = "Confirm",
  tone = "danger",
  loading,
  onConfirm,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  confirmLabel?: string;
  tone?: "danger" | "primary";
  loading?: boolean;
  onConfirm: () => void;
}) {
  return (
    <AdminModal
      open={open}
      onOpenChange={onOpenChange}
      title={title}
      footer={
        <>
          <Button variant="adminOutline" size="sm" onClick={() => onOpenChange(false)} disabled={loading}>
            Cancel
          </Button>
          <Button
            size="sm"
            variant={tone === "danger" ? "danger" : "admin"}
            onClick={onConfirm}
            loading={loading}
          >
            {confirmLabel}
          </Button>
        </>
      }
    >
      <div className="flex gap-3 rounded-md border border-admin-line bg-admin-soft p-4">
        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-danger" />
        <p className="text-sm leading-relaxed text-admin-muted">{description ?? "This action cannot be undone."}</p>
      </div>
    </AdminModal>
  );
}

/* ------------------------------------------------------------------ */
/* Pagination, empty & error states                                    */
/* ------------------------------------------------------------------ */

export function AdminPagination({
  page,
  lastPage,
  total,
  onChange,
  className,
}: {
  page: number;
  lastPage: number;
  total?: number;
  onChange: (page: number) => void;
  className?: string;
}) {
  if (!lastPage || lastPage <= 1) return null;

  const pages = Array.from({ length: lastPage }, (_, index) => index + 1).filter(
    (candidate) => candidate === 1 || candidate === lastPage || Math.abs(candidate - page) <= 1,
  );

  return (
    <div className={cn("flex flex-col items-center justify-between gap-3 sm:flex-row", className)}>
      <p className="text-xs text-admin-muted">
        Page {page} of {lastPage}
        {typeof total === "number" ? ` · ${total} records` : ""}
      </p>
      <nav className="flex items-center gap-1" aria-label="Pagination">
        <button
          type="button"
          onClick={() => onChange(Math.max(1, page - 1))}
          disabled={page === 1}
          className="flex h-8 w-8 items-center justify-center rounded-md border border-admin-line text-admin-muted transition-colors hover:bg-admin-soft hover:text-admin-text disabled:opacity-40"
          aria-label="Previous page"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
        {pages.map((candidate, index) => {
          const previous = pages[index - 1];
          const gap = previous && candidate - previous > 1;
          return (
            <React.Fragment key={candidate}>
              {gap ? <span className="px-1 text-xs text-admin-muted">…</span> : null}
              <button
                type="button"
                onClick={() => onChange(candidate)}
                aria-current={candidate === page ? "page" : undefined}
                className={cn(
                  "flex h-8 min-w-8 items-center justify-center rounded-md border px-2 text-xs transition-colors",
                  candidate === page
                    ? "border-admin-accent bg-admin-accent text-admin-panel"
                    : "border-admin-line text-admin-muted hover:bg-admin-soft hover:text-admin-text",
                )}
              >
                {candidate}
              </button>
            </React.Fragment>
          );
        })}
        <button
          type="button"
          onClick={() => onChange(Math.min(lastPage, page + 1))}
          disabled={page === lastPage}
          className="flex h-8 w-8 items-center justify-center rounded-md border border-admin-line text-admin-muted transition-colors hover:bg-admin-soft hover:text-admin-text disabled:opacity-40"
          aria-label="Next page"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </nav>
    </div>
  );
}

export function AdminEmpty({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
      <span className="mb-4 flex h-11 w-11 items-center justify-center rounded-full bg-admin-soft text-admin-muted">
        <ImageIcon className="h-5 w-5" />
      </span>
      <p className="text-sm font-medium text-admin-text">{title}</p>
      {description ? <p className="mt-1 max-w-sm text-xs leading-relaxed text-admin-muted">{description}</p> : null}
      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  );
}

export function AdminError({ message, onRetry }: { message?: string; onRetry?: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
      <span className="mb-4 flex h-11 w-11 items-center justify-center rounded-full bg-danger/10 text-danger">
        <AlertTriangle className="h-5 w-5" />
      </span>
      <p className="text-sm font-medium text-admin-text">Something interrupted us</p>
      <p className="mt-1 max-w-sm text-xs text-admin-muted">{message ?? "Please try again in a moment."}</p>
      {onRetry ? (
        <Button variant="adminOutline" size="sm" className="mt-5" onClick={onRetry}>
          <RefreshCw className="h-3.5 w-3.5" /> Try again
        </Button>
      ) : null}
    </div>
  );
}

export function AdminTableSkeleton({ rows = 6, cols = 5 }: { rows?: number; cols?: number }) {
  return (
    <div className="divide-y divide-admin-line">
      {Array.from({ length: rows }).map((_, row) => (
        <div key={row} className="flex items-center gap-4 px-4 py-3.5">
          {Array.from({ length: cols }).map((__, col) => (
            <div
              key={col}
              className="h-3.5 animate-pulse rounded bg-admin-soft"
              style={{ width: col === 0 ? "28%" : `${Math.max(8, 46 / cols)}%` }}
            />
          ))}
        </div>
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Media                                                               */
/* ------------------------------------------------------------------ */

export function AdminThumb({
  src,
  alt,
  className,
}: {
  src?: string | null;
  alt?: string;
  className?: string;
}) {
  const url = mediaUrl(src);
  return (
    <span
      className={cn(
        "flex h-11 w-9 shrink-0 items-center justify-center overflow-hidden rounded border border-admin-line bg-admin-soft",
        className,
      )}
    >
      {url ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={url} alt={alt ?? ""} className="h-full w-full object-cover" loading="lazy" />
      ) : (
        <ImageIcon className="h-4 w-4 text-admin-muted" />
      )}
    </span>
  );
}

export function AdminImageField({
  value,
  onChange,
  folder = "products",
  label = "Image",
  hint,
  className,
}: {
  value?: string | null;
  onChange: (path: string | null) => void;
  folder?: "products" | "categories" | "collections" | "banners" | "settings" | "brands";
  label?: string;
  hint?: string;
  className?: string;
}) {
  const inputRef = React.useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = React.useState(false);
  const url = mediaUrl(value);

  async function upload(file?: File | null) {
    if (!file) return;
    setUploading(true);
    try {
      const result = await adminApi.upload(file, folder);
      onChange(result.data.path);
      toast.success("Image uploaded.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Upload failed.");
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  return (
    <div className={className}>
      <p className="mb-1.5 text-xs font-medium text-admin-muted">{label}</p>
      <div className="flex items-start gap-3">
        <div className="flex h-20 w-16 shrink-0 items-center justify-center overflow-hidden rounded-md border border-admin-line bg-admin-soft">
          {uploading ? (
            <Loader2 className="h-5 w-5 animate-spin text-admin-muted" />
          ) : url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={url} alt="" className="h-full w-full object-cover" />
          ) : (
            <ImageIcon className="h-5 w-5 text-admin-muted" />
          )}
        </div>
        <div className="min-w-0 flex-1 space-y-2">
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant="adminOutline"
              size="sm"
              onClick={() => inputRef.current?.click()}
              loading={uploading}
            >
              <Upload className="h-3.5 w-3.5" /> {url ? "Replace" : "Upload"}
            </Button>
            {url ? (
              <Button type="button" variant="adminGhost" size="sm" onClick={() => onChange(null)}>
                Remove
              </Button>
            ) : null}
          </div>
          <input
            value={value ?? ""}
            onChange={(event) => onChange(event.target.value || null)}
            placeholder="Or paste an image path / URL"
            className={adminInputClass}
            aria-label={`${label} path`}
          />
        </div>
      </div>
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/avif"
        className="hidden"
        onChange={(event) => void upload(event.target.files?.[0])}
      />
      {hint ? <p className="mt-1.5 text-xs text-admin-muted">{hint}</p> : null}
    </div>
  );
}

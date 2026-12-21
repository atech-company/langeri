"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { useLocale } from "@/lib/i18n/locale-provider";

const fieldBase =
  "w-full border border-line bg-white/70 px-3.5 text-sm text-ink placeholder:text-stone/60 transition-colors focus:border-gold focus:bg-white focus:outline-none disabled:cursor-not-allowed disabled:opacity-60";

export const Label = React.forwardRef<HTMLLabelElement, React.LabelHTMLAttributes<HTMLLabelElement>>(
  ({ className, ...props }, ref) => (
    <label
      ref={ref}
      className={cn("mb-1.5 block text-[11px] uppercase tracking-[0.16em] text-stone", className)}
      {...props}
    />
  ),
);
Label.displayName = "Label";

export const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(
  ({ className, ...props }, ref) => <input ref={ref} className={cn(fieldBase, "h-11", className)} {...props} />,
);
Input.displayName = "Input";

export const Textarea = React.forwardRef<HTMLTextAreaElement, React.TextareaHTMLAttributes<HTMLTextAreaElement>>(
  ({ className, ...props }, ref) => (
    <textarea ref={ref} className={cn(fieldBase, "min-h-28 py-2.5 leading-relaxed", className)} {...props} />
  ),
);
Textarea.displayName = "Textarea";

export const Select = React.forwardRef<HTMLSelectElement, React.SelectHTMLAttributes<HTMLSelectElement>>(
  ({ className, children, ...props }, ref) => (
    <select
      ref={ref}
      className={cn(
        fieldBase,
        "h-11 appearance-none bg-[url('data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%20width%3D%2212%22%20height%3D%228%22%3E%3Cpath%20d%3D%22M1%201l5%205%205-5%22%20fill%3D%22none%22%20stroke%3D%22%236f665c%22%20stroke-width%3D%221.2%22/%3E%3C/svg%3E')] bg-[length:12px_8px] bg-[right_0.9rem_center] bg-no-repeat pr-9",
        className,
      )}
      {...props}
    >
      {children}
    </select>
  ),
);
Select.displayName = "Select";

export function Field({
  label,
  htmlFor,
  error,
  hint,
  className,
  children,
}: {
  label?: string;
  htmlFor?: string;
  error?: string | null;
  hint?: string;
  className?: string;
  children: React.ReactNode;
}) {
  const { l } = useLocale();
  return (
    <div className={className}>
      {label ? <Label htmlFor={htmlFor}>{l(label)}</Label> : null}
      {children}
      {error ? <p className="mt-1.5 text-xs text-danger">{error}</p> : null}
      {!error && hint ? <p className="mt-1.5 text-xs text-stone">{l(hint)}</p> : null}
    </div>
  );
}

export function FieldError({ children }: { children?: React.ReactNode }) {
  if (!children) return null;
  return <p className="mt-1.5 text-xs text-danger">{children}</p>;
}

export function AdminField({
  label,
  htmlFor,
  error,
  hint,
  className,
  children,
}: {
  label?: string;
  htmlFor?: string;
  error?: string | null;
  hint?: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={className}>
      {label ? (
        <label htmlFor={htmlFor} className="mb-1.5 block text-xs font-medium text-admin-muted">
          {label}
        </label>
      ) : null}
      {children}
      {error ? <p className="mt-1.5 text-xs text-danger">{error}</p> : null}
      {!error && hint ? <p className="mt-1.5 text-xs text-admin-muted">{hint}</p> : null}
    </div>
  );
}

export const adminInputClass =
  "h-10 w-full rounded-md border border-admin-line bg-admin-panel px-3 text-sm text-admin-text placeholder:text-admin-muted/60 focus:border-champagne focus:outline-none";

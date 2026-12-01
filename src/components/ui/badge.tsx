import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1 whitespace-nowrap font-medium uppercase tracking-[0.12em]",
  {
    variants: {
      variant: {
        default: "bg-ink text-cream",
        outline: "border border-line text-stone",
        gold: "bg-champagne/20 text-gold",
        success: "bg-success/10 text-success",
        warning: "bg-warning/10 text-warning",
        danger: "bg-danger/10 text-danger",
        info: "bg-blue-500/10 text-blue-700",
        neutral: "bg-sand text-charcoal",
        blush: "bg-blush/40 text-rose",
      },
      size: {
        sm: "px-1.5 py-0.5 text-[9px]",
        md: "px-2.5 py-1 text-[10px]",
        lg: "px-3 py-1.5 text-[10px]",
      },
    },
    defaultVariants: { variant: "default", size: "md" },
  },
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, size, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant, size }), className)} {...props} />;
}

const statusTones: Record<string, BadgeProps["variant"]> = {
  pending: "warning",
  confirmed: "info",
  processing: "info",
  shipped: "gold",
  delivered: "success",
  cancelled: "danger",
  returned: "neutral",
  unpaid: "warning",
  paid: "success",
  refunded: "neutral",
  failed: "danger",
  active: "success",
  inactive: "neutral",
};

export function StatusBadge({ status, className }: { status: string; className?: string }) {
  return (
    <Badge variant={statusTones[status] ?? "neutral"} className={className}>
      {status.replace(/_/g, " ")}
    </Badge>
  );
}

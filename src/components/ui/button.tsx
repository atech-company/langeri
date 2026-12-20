"use client";

import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap font-medium transition-all duration-300 disabled:pointer-events-none disabled:opacity-45 focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        primary: "border border-gold bg-gold text-white hover:border-ink hover:bg-ink",
        gold: "border border-gold bg-gold text-white hover:bg-[#a87831]",
        outline: "border border-ink/25 text-ink hover:border-ink hover:bg-ink hover:text-cream",
        ghost: "text-ink hover:bg-ink/5",
        link: "h-auto p-0 text-ink underline underline-offset-4 hover:text-gold",
        subtle: "bg-sand text-ink hover:bg-beige",
        danger: "bg-danger text-white hover:bg-[#8f3b34]",
        admin: "bg-admin-accent text-admin-panel hover:opacity-90",
        adminOutline: "border border-admin-line text-admin-text hover:bg-admin-soft",
        adminGhost: "text-admin-muted hover:bg-admin-soft hover:text-admin-text",
      },
      size: {
        sm: "h-8 px-3 text-[10px] uppercase tracking-[0.16em]",
        md: "h-11 px-6 text-[11px] uppercase tracking-[0.18em]",
        lg: "h-12 px-8 text-[11px] uppercase tracking-[0.2em]",
        icon: "h-10 w-10",
        iconSm: "h-8 w-8",
        none: "",
      },
    },
    defaultVariants: { variant: "primary", size: "md" },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
  loading?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, loading = false, children, disabled, ...props }, ref) => {
    const classes = cn(buttonVariants({ variant, size }), className);

    // Slot requires a single element child, so the loading spinner must not be
    // rendered alongside the slotted element.
    if (asChild) {
      return (
        <Slot className={classes} ref={ref} {...props}>
          {children}
        </Slot>
      );
    }

    return (
      <button className={classes} ref={ref} disabled={disabled || loading} {...props}>
        {loading ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : null}
        {children}
      </button>
    );
  },
);
Button.displayName = "Button";

export { buttonVariants };

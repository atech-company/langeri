"use client";

import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { useLocale } from "@/lib/i18n/locale-provider";

export function Breadcrumbs({ items }: { items: { label: string; href?: string }[] }) {
  const { l } = useLocale();
  return (
    <nav className="flex flex-wrap items-center gap-1.5 text-[10px] uppercase tracking-[0.14em] text-stone">
      <Link href="/" className="transition-colors hover:text-ink">{l("Home")}</Link>
      {items.map((item, index) => (
        <span key={`${item.label}-${index}`} className="flex items-center gap-1.5">
          <ChevronRight className="h-3 w-3 text-stone/50" />
          {item.href ? (
            <Link href={item.href} className="transition-colors hover:text-ink">{l(item.label)}</Link>
          ) : (
            <span className="text-ink">{l(item.label)}</span>
          )}
        </span>
      ))}
    </nav>
  );
}

export function PageIntro({
  eyebrow,
  title,
  description,
  breadcrumbs,
  align = "left",
  className,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  breadcrumbs?: { label: string; href?: string }[];
  align?: "left" | "center";
  className?: string;
}) {
  const { l } = useLocale();
  return (
    <div className={cn("relative overflow-hidden border-b border-white/10 bg-ink text-cream [&_.text-ink]:text-cream [&_.text-stone]:text-cream/55", className)}>
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_15%_20%,rgba(189,139,61,0.22),transparent_36%)]" />
      <div className={cn("container-luxe relative flex min-h-[260px] flex-col justify-center py-14 md:min-h-[320px] md:py-20", align === "center" && "text-center")}>
        {breadcrumbs ? (
          <div className={cn("mb-6", align === "center" && "flex justify-center")}>
            <Breadcrumbs items={breadcrumbs} />
          </div>
        ) : null}
        {eyebrow ? <p className="eyebrow mb-3">{l(eyebrow)}</p> : null}
        <h1 className="font-serif text-4xl font-semibold leading-tight text-cream sm:text-6xl">{l(title)}</h1>
        {description ? (
          <p className={cn("mt-4 max-w-2xl text-[13px] leading-relaxed text-cream/65", align === "center" && "mx-auto")}>
            {l(description)}
          </p>
        ) : null}
      </div>
    </div>
  );
}

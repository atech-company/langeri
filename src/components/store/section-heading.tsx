"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { useLocale } from "@/lib/i18n/locale-provider";

export function SectionHeading({
  eyebrow,
  title,
  description,
  href,
  linkLabel = "View all",
  className,
  align = "left",
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  href?: string;
  linkLabel?: string;
  className?: string;
  align?: "left" | "center";
}) {
  const { l } = useLocale();
  return (
    <div
      className={cn(
        "flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between",
        align === "center" && "sm:flex-col sm:items-center sm:text-center",
        className,
      )}
    >
      <div className={cn(align === "center" && "mx-auto max-w-2xl")}>
        {eyebrow ? <p className="eyebrow mb-3">{l(eyebrow)}</p> : null}
        <h2 className="font-serif text-3xl leading-tight text-ink sm:text-[2.5rem]">{l(title)}</h2>
        {description ? (
          <p className={cn("mt-3 max-w-xl text-[13px] leading-relaxed text-stone", align === "center" && "mx-auto")}>
            {l(description)}
          </p>
        ) : null}
      </div>

      {href ? (
        <Link
          href={href}
          className="group inline-flex items-center gap-2 whitespace-nowrap text-[10px] uppercase tracking-[0.2em] text-ink transition-colors hover:text-gold"
        >
          {l(linkLabel)}
          <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
        </Link>
      ) : null}
    </div>
  );
}

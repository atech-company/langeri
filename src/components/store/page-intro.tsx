import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

export function Breadcrumbs({ items }: { items: { label: string; href?: string }[] }) {
  return (
    <nav className="flex flex-wrap items-center gap-1.5 text-[10px] uppercase tracking-[0.14em] text-stone">
      <Link href="/" className="transition-colors hover:text-ink">Home</Link>
      {items.map((item, index) => (
        <span key={`${item.label}-${index}`} className="flex items-center gap-1.5">
          <ChevronRight className="h-3 w-3 text-stone/50" />
          {item.href ? (
            <Link href={item.href} className="transition-colors hover:text-ink">{item.label}</Link>
          ) : (
            <span className="text-ink">{item.label}</span>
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
  return (
    <div className={cn("border-b border-line bg-ivory", className)}>
      <div className={cn("container-luxe py-10 md:py-14", align === "center" && "text-center")}>
        {breadcrumbs ? (
          <div className={cn("mb-6", align === "center" && "flex justify-center")}>
            <Breadcrumbs items={breadcrumbs} />
          </div>
        ) : null}
        {eyebrow ? <p className="eyebrow mb-3">{eyebrow}</p> : null}
        <h1 className="font-serif text-4xl leading-tight text-ink sm:text-5xl">{title}</h1>
        {description ? (
          <p className={cn("mt-4 max-w-2xl text-[13px] leading-relaxed text-stone", align === "center" && "mx-auto")}>
            {description}
          </p>
        ) : null}
      </div>
    </div>
  );
}

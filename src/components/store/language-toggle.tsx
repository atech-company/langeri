"use client";

import { Languages } from "lucide-react";
import { LOCALE_TOGGLE_LABEL } from "@/lib/i18n";
import { useLocale } from "@/lib/i18n/locale-provider";
import { cn } from "@/lib/utils";

/**
 * One-tap language switch. The pill shows the language you get *next* —
 * "EN" while browsing in Arabic, "ع" while browsing in English.
 */
export function LanguageToggle({ className }: { className?: string }) {
  const { locale, toggleLocale, t } = useLocale();
  const next = LOCALE_TOGGLE_LABEL[locale];

  return (
    <button
      type="button"
      onClick={toggleLocale}
      lang={locale === "ar" ? "en" : "ar"}
      aria-label={t("lang.switch")}
      title={t("lang.switch")}
      className={cn(
        "group flex h-9 items-center gap-1.5 rounded-full border border-blush/70 bg-white/60 px-2.5 text-ink transition-all duration-300 hover:-translate-y-0.5 hover:border-rose/60 hover:bg-blush/40 active:translate-y-0 active:scale-95",
        className,
      )}
    >
      <Languages
        aria-hidden
        className="h-[14px] w-[14px] text-rose transition-transform duration-300 group-hover:rotate-12"
      />
      <span className="text-[10px] font-medium uppercase tracking-[0.14em]">{next}</span>
    </button>
  );
}

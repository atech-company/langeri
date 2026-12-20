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
        "group flex h-9 items-center gap-1.5 border border-ink/20 bg-white/60 px-2.5 text-ink transition-all duration-300 hover:border-gold hover:bg-gold hover:text-white active:scale-95",
        className,
      )}
    >
      <Languages
        aria-hidden
        className="h-[14px] w-[14px] text-gold transition-transform duration-300 group-hover:rotate-12 group-hover:text-white"
      />
      <span className="text-[10px] font-medium uppercase tracking-[0.14em]">{next}</span>
    </button>
  );
}

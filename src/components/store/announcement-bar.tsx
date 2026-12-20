"use client";

import { useState } from "react";
import { X } from "lucide-react";
import { useSettings } from "@/components/providers";
import { useLocale } from "@/lib/i18n/locale-provider";
import { usePathname } from "next/navigation";

export function AnnouncementBar() {
  const settings = useSettings();
  const { t, pick } = useLocale();
  const [visible, setVisible] = useState(true);
  const pathname = usePathname();

  const announcement = pick(settings.announcement_ar, settings.announcement);
  if (!visible || !announcement || pathname === "/") return null;

  return (
    <div className="relative bg-ink text-cream">
      <div className="container-luxe flex h-9 items-center justify-center">
        <p className="truncate text-center text-[10px] uppercase tracking-[0.18em] text-cream/90 sm:text-[11px] sm:tracking-[0.22em]">
          {announcement}
        </p>
        <button
          type="button"
          onClick={() => setVisible(false)}
          aria-label={t("announcement.dismiss")}
          className="absolute end-4 text-cream/60 transition-colors hover:text-cream"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}

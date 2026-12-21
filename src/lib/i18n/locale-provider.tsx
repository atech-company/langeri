"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  DEFAULT_LOCALE,
  LOCALE_COOKIE,
  LOCALE_DIRECTION,
  LOCALE_STORAGE_KEY,
  pick,
  readLocale,
  translate,
  localize,
  type Locale,
  type MessageKey,
  type TranslationParams,
} from "@/lib/i18n";

interface LocaleValue {
  locale: Locale;
  dir: "rtl" | "ltr";
  isRtl: boolean;
  setLocale: (next: Locale) => void;
  toggleLocale: () => void;
  t: (key: MessageKey, params?: TranslationParams) => string;
  l: (english: string) => string;
  /** Pick the Arabic or English side of a bilingual value coming from the API. */
  pick: (arabic?: string | null, english?: string | null) => string;
}

const LocaleContext = createContext<LocaleValue | null>(null);

function readStoredLocale(): Locale {
  const match = document.cookie.match(new RegExp(`(?:^|;\\s*)${LOCALE_COOKIE}=([^;]*)`));
  if (match?.[1]) return readLocale(match[1]);

  try {
    return readLocale(window.localStorage.getItem(LOCALE_STORAGE_KEY));
  } catch {
    return DEFAULT_LOCALE;
  }
}

function persistLocale(locale: Locale) {
  document.cookie = `${LOCALE_COOKIE}=${locale}; path=/; max-age=31536000; samesite=lax`;
  try {
    window.localStorage.setItem(LOCALE_STORAGE_KEY, locale);
  } catch {
    /* private mode — the cookie is enough */
  }
}

export function LocaleProvider({ children }: { children: ReactNode }) {
  // The server always paints Arabic first, so the first client render must
  // match it; the visitor's saved choice is applied right after mount.
  const [locale, setLocaleState] = useState<Locale>(DEFAULT_LOCALE);

  useEffect(() => {
    setLocaleState(readStoredLocale());
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    root.lang = locale;
    root.dir = LOCALE_DIRECTION[locale];
  }, [locale]);

  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key === LOCALE_STORAGE_KEY) setLocaleState(readLocale(event.newValue));
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const setLocale = useCallback((next: Locale) => {
    persistLocale(next);
    setLocaleState(next);
  }, []);

  const toggleLocale = useCallback(() => {
    setLocaleState((current) => {
      const next: Locale = current === "ar" ? "en" : "ar";
      persistLocale(next);
      return next;
    });
  }, []);

  const value = useMemo<LocaleValue>(
    () => ({
      locale,
      dir: LOCALE_DIRECTION[locale],
      isRtl: locale === "ar",
      setLocale,
      toggleLocale,
      t: (key, params) => translate(locale, key, params),
      l: (english) => localize(locale, english),
      pick: (arabic, english) => pick(locale, arabic, english),
    }),
    [locale, setLocale, toggleLocale],
  );

  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>;
}

export function useLocale() {
  const context = useContext(LocaleContext);
  if (!context) throw new Error("useLocale must be used inside Providers");
  return context;
}

export type Locale = "ar" | "en";

export const LOCALES: Locale[] = ["ar", "en"];

/** Arabic is the primary language of the storefront; English is the alternative. */
export const DEFAULT_LOCALE: Locale = "ar";

export const LOCALE_COOKIE = "lq_locale_v2";
export const LOCALE_STORAGE_KEY = "lq_locale_v2";

export const LOCALE_DIRECTION: Record<Locale, "rtl" | "ltr"> = { ar: "rtl", en: "ltr" };

/** Label shown on the toggle button: it names the language you switch *to*. */
export const LOCALE_TOGGLE_LABEL: Record<Locale, string> = { ar: "EN", en: "ع" };

export type TranslationParams = Record<string, string | number>;

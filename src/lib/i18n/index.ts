import { ar } from "./locales/ar";
import { en, type MessageKey } from "./locales/en";
import { DEFAULT_LOCALE, type Locale, type TranslationParams } from "./types";

export * from "./types";
export type { MessageKey };

const dictionaries: Record<Locale, Record<MessageKey, string>> = { ar, en };

export function getDictionary(locale: Locale): Record<MessageKey, string> {
  return dictionaries[locale] ?? dictionaries[DEFAULT_LOCALE];
}

export function translate(locale: Locale, key: MessageKey, params?: TranslationParams): string {
  const template = getDictionary(locale)[key] ?? dictionaries[DEFAULT_LOCALE][key] ?? key;
  if (!params) return template;

  return template.replace(/\{(\w+)\}/g, (match, name: string) =>
    name in params ? String(params[name]) : match,
  );
}

/** Cookie values are untrusted input — anything unknown falls back to the default. */
export function readLocale(value?: string | null): Locale {
  return value === "en" || value === "ar" ? value : DEFAULT_LOCALE;
}

/** Pick the Arabic or English value of a bilingual field coming from the API. */
export function pick(locale: Locale, arabic?: string | null, english?: string | null): string {
  const value = locale === "ar" ? arabic || english : english || arabic;
  return value ?? "";
}

/**
 * Brand names live in settings so the shop can be renamed without a deploy.
 * The Arabic name is the primary one for the Syrian market.
 */
export function brandName(
  locale: Locale,
  settings: { store_name?: string | null; store_name_ar?: string | null },
): string {
  if (locale === "ar") return settings.store_name_ar || "لانجري كوين";
  return settings.store_name || "Lingerie Queen";
}

const NAV_KEYS: Record<string, MessageKey> = {
  lingerie: "nav.lingerie",
  sleepwear: "nav.sleepwear",
  "new in": "nav.newIn",
  "new arrivals": "nav.newIn",
  clothing: "nav.clothing",
  accessories: "nav.accessories",
  "the soft edit": "nav.softEdit",
  shop: "nav.shop",
  branches: "nav.branches",
  collections: "nav.collections",
  sale: "nav.sale",
};

const PAGE_KEYS: Record<string, MessageKey> = {
  "our story": "page.ourStory",
  "shipping & returns": "page.shipping",
  "care guide": "page.care",
  "privacy policy": "page.privacy",
  "terms & conditions": "page.terms",
};

/**
 * Menu labels are stored in English in the database, so known labels are
 * translated by name; anything unrecognised is shown as-is.
 */
export function navLabel(locale: Locale, label: string): string {
  const key = NAV_KEYS[label.trim().toLowerCase()];
  return key ? translate(locale, key) : label;
}

export function pageLabel(locale: Locale, label: string): string {
  const key = PAGE_KEYS[label.trim().toLowerCase()];
  return key ? translate(locale, key) : label;
}

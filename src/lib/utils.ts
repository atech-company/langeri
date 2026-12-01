import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatMoney(value: number | string | null | undefined, symbol = "$") {
  const amount = Number(value ?? 0);
  if (!Number.isFinite(amount)) return `${symbol}0.00`;
  return `${symbol}${amount.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function formatLbp(value: number | string | null | undefined, rate = 89500) {
  const amount = Number(value ?? 0) * Number(rate || 0);
  if (!Number.isFinite(amount)) return "0 LBP";
  return `${Math.round(amount / 1000) * 1000} LBP`.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

export function formatDate(value?: string | null, opts?: Intl.DateTimeFormatOptions) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("en-GB", opts ?? { day: "numeric", month: "short", year: "numeric" });
}

export function formatDateTime(value?: string | null) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return `${formatDate(value)} · ${date.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })}`;
}

export function discountPercent(price: number | string, salePrice?: number | string | null) {
  const base = Number(price);
  const sale = Number(salePrice ?? 0);
  if (!sale || !base || sale >= base) return null;
  return Math.round((1 - sale / base) * 100);
}

export function stripHtml(html?: string | null) {
  return (html ?? "").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
}

const blockedTags = "script|style|iframe|object|embed|form|input|button|textarea|select|link|meta|base";

/**
 * Lightweight allow-by-default sanitiser for CMS page HTML.
 * Removes script-like tags, inline event handlers and javascript: URLs
 * so admin-authored content cannot execute code in the storefront.
 */
export function sanitizeHtml(html?: string | null) {
  if (!html) return "";
  return html
    .replace(new RegExp(`<\\s*(${blockedTags})[^>]*>[\\s\\S]*?<\\s*/\\s*\\1\\s*>`, "gi"), "")
    .replace(new RegExp(`<\\s*/?\\s*(${blockedTags})[^>]*>`, "gi"), "")
    .replace(/\son\w+\s*=\s*(["']).*?\1/gi, "")
    .replace(/\son\w+\s*=\s*[^\s>]+/gi, "")
    .replace(/(href|src)\s*=\s*(["'])\s*javascript:[^"']*\2/gi, '$1="#"');
}

export function truncate(value: string | null | undefined, length = 120) {
  const text = value ?? "";
  return text.length > length ? `${text.slice(0, length).trim()}…` : text;
}

export function initials(name?: string | null) {
  return (name ?? "M")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}

export function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export function mediaUrl(path?: string | null) {
  if (!path) return null;
  if (/^https?:\/\//i.test(path)) return path;
  const origin = process.env.NEXT_PUBLIC_API_ORIGIN ?? "http://127.0.0.1:8000";
  return `${origin}/storage/${path.replace(/^\/+/, "")}`;
}

export function orderStatusLabel(status: string) {
  return status.replace(/_/g, " ").replace(/\b\w/g, (letter) => letter.toUpperCase());
}

export function toNumber(value: unknown, fallback = 0) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

export function debounce<T extends (...args: never[]) => void>(fn: T, delay = 300) {
  let timer: ReturnType<typeof setTimeout>;
  return (...args: Parameters<T>) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
}

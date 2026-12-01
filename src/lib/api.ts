import axios, { AxiosError, AxiosResponse } from "axios";
import type { PaginationMeta } from "./types";

export const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://127.0.0.1:8000/api/v1";
export const API_ORIGIN = process.env.NEXT_PUBLIC_API_ORIGIN ?? "http://127.0.0.1:8000";

export const STORE_TOKEN_KEY = "muse:token";
export const ADMIN_TOKEN_KEY = "muse:admin-token";
export const CART_TOKEN_KEY = "muse:cart-token";
export const LAST_ORDER_KEY = "muse:last-order";
export const CART_EVENT = "muse:cart-updated";
export const AUTH_EVENT = "muse:auth-changed";

const isBrowser = () => typeof window !== "undefined";

interface Envelope<T> {
  success: boolean;
  message: string;
  data: T;
  meta?: PaginationMeta;
}

export class ApiError extends Error {
  status?: number;
  errors?: Record<string, string[]>;

  constructor(message: string, status?: number, errors?: Record<string, string[]>) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.errors = errors;
  }
}

export interface Result<T> {
  data: T;
  meta?: PaginationMeta;
  message: string;
}

export function readToken(kind: "store" | "admin" = "store") {
  if (!isBrowser()) return null;
  return window.localStorage.getItem(kind === "admin" ? ADMIN_TOKEN_KEY : STORE_TOKEN_KEY);
}

export function writeToken(token: string | null, kind: "store" | "admin" = "store") {
  if (!isBrowser()) return;
  const key = kind === "admin" ? ADMIN_TOKEN_KEY : STORE_TOKEN_KEY;
  if (token) window.localStorage.setItem(key, token);
  else window.localStorage.removeItem(key);
  window.dispatchEvent(new Event(AUTH_EVENT));
}

export function readCartToken() {
  if (!isBrowser()) return null;
  return window.localStorage.getItem(CART_TOKEN_KEY);
}

export function readAdminToken() {
  return readToken("admin");
}

function createClient(kind: "store" | "admin") {
  const client = axios.create({
    baseURL: API_URL,
    timeout: 25000,
    headers: { Accept: "application/json" },
  });

  client.interceptors.request.use((config) => {
    if (!isBrowser()) return config;

    const token = window.localStorage.getItem(kind === "admin" ? ADMIN_TOKEN_KEY : STORE_TOKEN_KEY);
    if (token) config.headers.Authorization = `Bearer ${token}`;

    if (kind === "store") {
      const cartToken = window.localStorage.getItem(CART_TOKEN_KEY);
      if (cartToken) config.headers["X-Cart-Token"] = cartToken;
    }

    return config;
  });

  client.interceptors.response.use(
    (response) => {
      if (kind === "store" && isBrowser()) {
        const cartToken = response.headers["x-cart-token"];
        if (cartToken && typeof cartToken === "string" && cartToken.length > 0) {
          const current = window.localStorage.getItem(CART_TOKEN_KEY);
          if (current !== cartToken) {
            window.localStorage.setItem(CART_TOKEN_KEY, cartToken);
            window.dispatchEvent(new Event(CART_EVENT));
          }
        }
      }
      return response;
    },
    (error: AxiosError<{ message?: string; errors?: Record<string, string[]> }>) => {
      const status = error.response?.status;
      const payload = error.response?.data;
      const message =
        payload?.message ||
        (status === 401
          ? "Please sign in to continue."
          : status === 403
            ? "You do not have permission to do that."
            : status === 404
              ? "We could not find what you were looking for."
              : status === 429
                ? "Too many attempts. Please try again shortly."
                : error.code === "ERR_NETWORK"
                  ? "We could not reach the store. Please try again."
                  : "Something went wrong. Please try again.");

      return Promise.reject(new ApiError(message, status, payload?.errors));
    },
  );

  return client;
}

const storeClient = createClient("store");
const adminClient = createClient("admin");

async function unwrap<T>(promise: Promise<AxiosResponse<Envelope<T>>>): Promise<Result<T>> {
  const response = await promise;
  return {
    data: response.data.data,
    meta: response.data.meta,
    message: response.data.message,
  };
}

type Params = Record<string, unknown> | undefined;

export const store = {
  get: <T>(url: string, params?: Params) => unwrap<T>(storeClient.get(url, { params })),
  post: <T>(url: string, body?: unknown) => unwrap<T>(storeClient.post(url, body)),
  put: <T>(url: string, body?: unknown) => unwrap<T>(storeClient.put(url, body)),
  patch: <T>(url: string, body?: unknown) => unwrap<T>(storeClient.patch(url, body)),
  delete: <T>(url: string, params?: Params) => unwrap<T>(storeClient.delete(url, { params })),
};

export const admin = {
  get: <T>(url: string, params?: Params) => unwrap<T>(adminClient.get(url, { params })),
  post: <T>(url: string, body?: unknown) => unwrap<T>(adminClient.post(url, body)),
  put: <T>(url: string, body?: unknown) => unwrap<T>(adminClient.put(url, body)),
  delete: <T>(url: string, body?: unknown) => unwrap<T>(adminClient.delete(url, { data: body })),
  upload: async (file: File, folder = "products") => {
    const form = new FormData();
    form.append("file", file);
    form.append("folder", folder);
    return unwrap<{ path: string; url: string }>(
      adminClient.post("/admin/uploads", form, { headers: { "Content-Type": "multipart/form-data" } }),
    );
  },
};

export function downloadWithAuth(path: string, filename: string) {
  const token = readAdminToken();
  return fetch(`${API_URL}${path}`, { headers: token ? { Authorization: `Bearer ${token}` } : {} })
    .then(async (response) => {
      if (!response.ok) throw new ApiError("Export failed.", response.status);
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
    });
}

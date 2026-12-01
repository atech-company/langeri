"use client";

import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { admin } from "./api";

export function useDebouncedValue<T>(value: T, delay = 350) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);
  return debounced;
}

/**
 * Thin wrappers around the admin API that keep pagination metadata
 * and stable cache keys for the whole studio.
 */

type Params = Record<string, unknown> | undefined;

export function useAdminList<T>(key: string, url: string, params?: Params, enabled = true) {
  return useQuery({
    queryKey: ["admin", key, params ?? {}],
    queryFn: () => admin.get<T[]>(url, params),
    enabled,
    placeholderData: (previous) => previous,
  });
}

export function useAdminItem<T>(key: string, url: string, enabled = true) {
  return useQuery({
    queryKey: ["admin", key, url],
    queryFn: () => admin.get<T>(url),
    enabled,
  });
}

export function useRefreshAdmin() {
  const queryClient = useQueryClient();
  return (key?: string) =>
    queryClient.invalidateQueries({ queryKey: key ? ["admin", key] : ["admin"] });
}

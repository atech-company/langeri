"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { store, ApiError } from "./api";
import { useAuth } from "@/components/providers";
import type {
  CatalogFilters,
  Category,
  Collection,
  CustomerAddress,
  HomeData,
  Navigation,
  Order,
  Page,
  Product,
  Review,
  Settings,
} from "./types";

export function useNavigation() {
  return useQuery({
    queryKey: ["navigation"],
    queryFn: async () => (await store.get<Navigation>("/navigation")).data,
    staleTime: 10 * 60_000,
  });
}

export function useHome() {
  return useQuery({
    queryKey: ["home"],
    queryFn: async () => (await store.get<HomeData>("/home")).data,
    staleTime: 60_000,
  });
}

export function useFilters() {
  return useQuery({
    queryKey: ["filters"],
    queryFn: async () => (await store.get<CatalogFilters>("/products/filters")).data,
    staleTime: 10 * 60_000,
  });
}

export function useCategories() {
  return useQuery({
    queryKey: ["categories"],
    queryFn: async () => (await store.get<Category[]>("/categories")).data,
    staleTime: 10 * 60_000,
  });
}

export function useCollections() {
  return useQuery({
    queryKey: ["collections"],
    queryFn: async () => (await store.get<Collection[]>("/collections")).data,
    staleTime: 10 * 60_000,
  });
}

export function useProducts(params: Record<string, unknown>) {
  return useQuery({
    queryKey: ["products", params],
    queryFn: async () => store.get<Product[]>("/products", params),
    placeholderData: (previous) => previous,
  });
}

export function useProduct(slug: string) {
  return useQuery({
    queryKey: ["product", slug],
    queryFn: async () =>
      (await store.get<{ product: Product; related: Product[]; average_rating: number | null }>(`/products/${slug}`))
        .data,
    enabled: Boolean(slug),
  });
}

export function useProductReviews(slug: string) {
  return useQuery({
    queryKey: ["reviews", slug],
    queryFn: async () => (await store.get<Review[]>(`/products/${slug}/reviews`)).data,
    enabled: Boolean(slug),
  });
}

export function usePage(slug: string) {
  return useQuery({
    queryKey: ["page", slug],
    queryFn: async () => (await store.get<Page>(`/pages/${slug}`)).data,
    enabled: Boolean(slug),
  });
}

export function useSettingsQuery() {
  return useQuery({
    queryKey: ["settings"],
    queryFn: async () => (await store.get<Settings>("/settings")).data,
    staleTime: 5 * 60_000,
  });
}

export function useWishlist() {
  const { isAuthenticated } = useAuth();
  return useQuery({
    queryKey: ["wishlist"],
    queryFn: async () => (await store.get<Product[]>("/wishlist")).data,
    enabled: isAuthenticated,
  });
}

export function useToggleWishlist() {
  const queryClient = useQueryClient();
  const { isAuthenticated } = useAuth();

  return useMutation({
    mutationFn: async (productId: number) => {
      if (!isAuthenticated) {
        throw new ApiError("Sign in to save pieces to your wishlist.", 401);
      }
      return (await store.post<{ saved: boolean }>("/wishlist/toggle", { product_id: productId })).data;
    },
    onSuccess: (result) => {
      toast.success(result.saved ? "Saved to your wishlist." : "Removed from your wishlist.");
      void queryClient.invalidateQueries({ queryKey: ["wishlist"] });
    },
    onError: (error: Error) => toast.error(error.message),
  });
}

export function useOrders(page = 1) {
  return useQuery({
    queryKey: ["orders", page],
    queryFn: async () => store.get<Order[]>("/orders", { page }),
  });
}

export function useOrder(orderNumber: string, enabled = true) {
  return useQuery({
    queryKey: ["order", orderNumber],
    queryFn: async () => (await store.get<Order>(`/orders/${orderNumber}`)).data,
    enabled: enabled && Boolean(orderNumber),
  });
}

export function useAddresses(enabled = true) {
  return useQuery({
    queryKey: ["addresses"],
    queryFn: async () => (await store.get<CustomerAddress[]>("/addresses")).data,
    enabled,
  });
}

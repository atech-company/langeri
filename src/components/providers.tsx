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
import { QueryClient, QueryClientProvider, useQuery, useQueryClient } from "@tanstack/react-query";
import { Toaster, toast } from "sonner";
import { AUTH_EVENT, CART_EVENT, STORE_TOKEN_KEY, store, writeToken } from "@/lib/api";
import { LocaleProvider } from "@/lib/i18n/locale-provider";
import type { Cart, Settings, StoreUser } from "@/lib/types";

/* ------------------------------------------------------------------ */
/* Settings                                                            */
/* ------------------------------------------------------------------ */

const defaultSettings: Settings = {
  store_name: "Lingerie Queen",
  store_name_ar: "لانجري كوين",
  tagline: "Lingerie & sleepwear",
  tagline_ar: "لانجري وملابس نوم",
  currency: "USD",
  currency_symbol: "$",
  lbp_rate: "89500",
  shipping_fee: "5",
  free_shipping_threshold: "100",
  announcement: "Free delivery on orders over $100 · Cash on delivery in every branch",
  announcement_ar: "توصيل مجاني للطلبات فوق ١٠٠ دولار · الدفع عند الاستلام في كل الفروع",
  footer_text:
    "Thoughtfully designed pieces, made to be worn and loved. Damascus, Syria.",
  footer_text_ar: "قطع مصمّمة بعناية، صُنعت لتُلبس وتُحب. دمشق، سوريا.",
};

const SettingsContext = createContext<Settings>(defaultSettings);

function SettingsProvider({ children }: { children: ReactNode }) {
  const { data } = useQuery({
    queryKey: ["settings"],
    queryFn: async () => (await store.get<Settings>("/settings")).data,
    staleTime: 5 * 60_000,
  });

  const value = useMemo(() => ({ ...defaultSettings, ...(data ?? {}) }), [data]);

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}

export function useSettings() {
  return useContext(SettingsContext);
}

/* ------------------------------------------------------------------ */
/* Auth                                                                */
/* ------------------------------------------------------------------ */

interface AuthValue {
  user: StoreUser | null;
  loading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<StoreUser>;
  register: (payload: {
    name: string;
    email: string;
    password: string;
    password_confirmation: string;
    phone?: string;
  }) => Promise<StoreUser>;
  logout: () => Promise<void>;
  refresh: () => Promise<void>;
}

const AuthContext = createContext<AuthValue | null>(null);

function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<StoreUser | null>(null);
  const [loading, setLoading] = useState(true);
  const queryClient = useQueryClient();

  const refresh = useCallback(async () => {
    if (typeof window === "undefined" || !window.localStorage.getItem(STORE_TOKEN_KEY)) {
      setUser(null);
      setLoading(false);
      return;
    }

    try {
      const result = await store.get<StoreUser>("/auth/me");
      setUser(result.data);
    } catch {
      writeToken(null);
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  useEffect(() => {
    const handler = () => {
      if (!window.localStorage.getItem(STORE_TOKEN_KEY)) setUser(null);
    };
    window.addEventListener(AUTH_EVENT, handler);
    return () => window.removeEventListener(AUTH_EVENT, handler);
  }, []);

  const login = useCallback(
    async (email: string, password: string) => {
      const result = await store.post<{ token: string; user: StoreUser }>("/auth/login", { email, password });
      writeToken(result.data.token);
      setUser(result.data.user);
      await queryClient.invalidateQueries({ queryKey: ["cart"] });
      await queryClient.invalidateQueries({ queryKey: ["wishlist"] });
      return result.data.user;
    },
    [queryClient],
  );

  const register = useCallback(
    async (payload: { name: string; email: string; password: string; password_confirmation: string; phone?: string }) => {
      const result = await store.post<{ token: string; user: StoreUser }>("/auth/register", payload);
      writeToken(result.data.token);
      setUser(result.data.user);
      await queryClient.invalidateQueries({ queryKey: ["cart"] });
      return result.data.user;
    },
    [queryClient],
  );

  const logout = useCallback(async () => {
    try {
      await store.post("/auth/logout");
    } catch {
      /* token may already be invalid */
    }
    writeToken(null);
    setUser(null);
    queryClient.removeQueries({ queryKey: ["orders"] });
    queryClient.removeQueries({ queryKey: ["addresses"] });
    queryClient.removeQueries({ queryKey: ["wishlist"] });
    await queryClient.invalidateQueries({ queryKey: ["cart"] });
  }, [queryClient]);

  const value = useMemo<AuthValue>(
    () => ({ user, loading, isAuthenticated: Boolean(user), login, register, logout, refresh }),
    [user, loading, login, register, logout, refresh],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside Providers");
  return context;
}

/* ------------------------------------------------------------------ */
/* Cart                                                                */
/* ------------------------------------------------------------------ */

interface CartValue {
  cart: Cart | null;
  loading: boolean;
  count: number;
  addItem: (variantId: number, quantity?: number) => Promise<Cart>;
  updateItem: (itemId: number, quantity: number) => Promise<Cart>;
  removeItem: (itemId: number) => Promise<Cart>;
  applyCoupon: (code: string | null) => Promise<Cart>;
  refresh: () => Promise<void>;
}

const CartContext = createContext<CartValue | null>(null);

function CartProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ["cart"],
    queryFn: async () => (await store.get<Cart>("/cart")).data,
    staleTime: 15_000,
    retry: false,
  });

  useEffect(() => {
    const handler = () => {
      void queryClient.invalidateQueries({ queryKey: ["cart"] });
    };
    window.addEventListener(CART_EVENT, handler);
    return () => window.removeEventListener(CART_EVENT, handler);
  }, [queryClient]);

  const addItem = useCallback(
    async (variantId: number, quantity = 1) => {
      const result = await store.post<Cart>("/cart/items", { variant_id: variantId, quantity });
      queryClient.setQueryData(["cart"], result.data);
      toast.success("Added to your bag");
      return result.data;
    },
    [queryClient],
  );

  const updateItem = useCallback(
    async (itemId: number, quantity: number) => {
      const result = await store.patch<Cart>(`/cart/items/${itemId}`, { quantity });
      queryClient.setQueryData(["cart"], result.data);
      return result.data;
    },
    [queryClient],
  );

  const removeItem = useCallback(
    async (itemId: number) => {
      const result = await store.delete<Cart>(`/cart/items/${itemId}`);
      queryClient.setQueryData(["cart"], result.data);
      toast.success("Removed from your bag");
      return result.data;
    },
    [queryClient],
  );

  const applyCoupon = useCallback(
    async (code: string | null) => {
      const result = await store.post<Cart>("/cart/coupon", { code });
      queryClient.setQueryData(["cart"], result.data);
      return result.data;
    },
    [queryClient],
  );

  const refresh = useCallback(async () => {
    await queryClient.invalidateQueries({ queryKey: ["cart"] });
  }, [queryClient]);

  const value = useMemo<CartValue>(
    () => ({
      cart: data ?? null,
      loading: isLoading,
      count: data?.count ?? 0,
      addItem,
      updateItem,
      removeItem,
      applyCoupon,
      refresh,
    }),
    [data, isLoading, addItem, updateItem, removeItem, applyCoupon, refresh],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart must be used inside Providers");
  return context;
}

/* ------------------------------------------------------------------ */
/* Root                                                                */
/* ------------------------------------------------------------------ */

export function Providers({ children }: { children: ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: { staleTime: 30_000, retry: 1, refetchOnWindowFocus: false },
        },
      }),
  );

  return (
    <LocaleProvider>
      <QueryClientProvider client={queryClient}>
        <SettingsProvider>
          <AuthProvider>
            <CartProvider>
              {children}
              <Toaster
                position="top-center"
                richColors
                closeButton
                toastOptions={{ style: { borderRadius: 0, fontSize: "13px" } }}
              />
            </CartProvider>
          </AuthProvider>
        </SettingsProvider>
      </QueryClientProvider>
    </LocaleProvider>
  );
}

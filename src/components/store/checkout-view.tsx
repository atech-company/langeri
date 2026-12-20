"use client";

import { useEffect, useMemo, useRef, useState, type ChangeEvent, type FormEvent, type ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, CreditCard, Landmark, ShieldCheck, Wallet } from "lucide-react";
import { toast } from "sonner";
import { useAuth, useCart, useSettings } from "@/components/providers";
import { useAddresses } from "@/lib/hooks";
import { ApiError, LAST_ORDER_KEY, store } from "@/lib/api";
import type { CheckoutSummary, Order } from "@/lib/types";
import { cn, formatMoney } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Field, Input, Textarea } from "@/components/ui/form";
import { Checkbox } from "@/components/ui/toggle";
import { EmptyState, ErrorState, Skeleton } from "@/components/ui/misc";
import { Breadcrumbs } from "./page-intro";

type PaymentKey = "cod" | "manual" | "online";

interface CheckoutFields {
  customer_name: string;
  email: string;
  phone: string;
  line1: string;
  line2: string;
  city: string;
  area: string;
  country: string;
  instructions: string;
  notes: string;
}

const emptyFields: CheckoutFields = {
  customer_name: "",
  email: "",
  phone: "",
  line1: "",
  line2: "",
  city: "",
  area: "",
  country: "Syria",
  instructions: "",
  notes: "",
};

const paymentCopy: Record<PaymentKey, string> = {
  cod: "Settle in cash when your pieces arrive. Available across Syria.",
  manual: "Bank transfer or in-store payment. We share the details with your confirmation.",
  online: "Pay securely by card. You will be guided through payment after ordering.",
};

const paymentIcons: Record<PaymentKey, ReactNode> = {
  cod: <Wallet className="h-4 w-4" strokeWidth={1.5} />,
  manual: <Landmark className="h-4 w-4" strokeWidth={1.5} />,
  online: <CreditCard className="h-4 w-4" strokeWidth={1.5} />,
};

function SectionTitle({ step, title, description }: { step: string; title: string; description?: string }) {
  return (
    <div className="flex items-start gap-4 border-b border-line pb-4">
      <span className="mt-1 font-serif text-sm tracking-[0.1em] text-champagne">{step}</span>
      <div>
        <h2 className="font-serif text-2xl leading-none text-ink">{title}</h2>
        {description ? <p className="mt-2 text-[12px] leading-relaxed text-stone">{description}</p> : null}
      </div>
    </div>
  );
}

export function CheckoutView() {
  const settings = useSettings();
  const router = useRouter();
  const queryClient = useQueryClient();
  const { user, isAuthenticated } = useAuth();
  const { cart: contextCart, loading: cartLoading } = useCart();
  const { data: addresses } = useAddresses(isAuthenticated);

  const summaryQuery = useQuery({
    queryKey: ["checkout"],
    queryFn: async () => (await store.get<CheckoutSummary>("/checkout")).data,
  });

  const cart = summaryQuery.data?.cart ?? contextCart;
  const symbol = !cart || cart.currency === settings.currency ? settings.currency_symbol ?? "ل.س" : cart.currency;

  const [fields, setFields] = useState<CheckoutFields>(emptyFields);
  const [method, setMethod] = useState<PaymentKey>("cod");
  const [saveAddress, setSaveAddress] = useState(true);
  const [busy, setBusy] = useState(false);
  const [placed, setPlaced] = useState(false);
  const [errors, setErrors] = useState<Record<string, string[]>>({});
  const prefilled = useRef(false);

  const methods = useMemo(
    () => (summaryQuery.data?.payment_methods ?? []).filter((option) => option.enabled),
    [summaryQuery.data],
  );

  useEffect(() => {
    if (methods.length > 0 && !methods.some((option) => option.key === method)) {
      setMethod(methods[0].key);
    }
  }, [methods, method]);

  useEffect(() => {
    if (prefilled.current) return;
    const address = addresses?.find((item) => item.is_default) ?? addresses?.[0];
    if (!user && !address) return;

    prefilled.current = true;
    setFields((current) => ({
      ...current,
      customer_name: current.customer_name || address?.full_name || user?.name || "",
      email: current.email || user?.email || "",
      phone: current.phone || address?.phone || user?.phone || "",
      line1: current.line1 || address?.line1 || "",
      line2: current.line2 || address?.line2 || "",
      city: current.city || address?.city || "",
      area: current.area || address?.area || "",
      country: current.country || address?.country || "Syria",
      instructions: current.instructions || address?.instructions || "",
    }));
  }, [addresses, user]);

  const update = (key: keyof CheckoutFields) => (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setFields((current) => ({ ...current, [key]: event.target.value }));

  const fieldError = (name: keyof CheckoutFields) => errors[name]?.[0] ?? null;

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy || !cart || cart.items.length === 0) return;

    setBusy(true);
    setErrors({});

    try {
      const result = await store.post<{ order: Order; payment: { method: string; instructions: string | null } }>(
        "/checkout",
        {
          ...fields,
          payment_method: method,
          save_address: isAuthenticated ? saveAddress : false,
        },
      );

      setPlaced(true);
      if (typeof window !== "undefined") {
        window.sessionStorage.setItem(LAST_ORDER_KEY, JSON.stringify(result.data));
      }

      await queryClient.invalidateQueries({ queryKey: ["cart"] });
      await queryClient.invalidateQueries({ queryKey: ["checkout"] });
      await queryClient.invalidateQueries({ queryKey: ["orders"] });

      router.push("/checkout/success");
    } catch (error) {
      if (error instanceof ApiError && error.errors) setErrors(error.errors);
      toast.error(error instanceof Error ? error.message : "We could not place your order.");
      setBusy(false);
    }
  }

  if (summaryQuery.isLoading && cartLoading) {
    return (
      <div className="container-luxe py-12">
        <Skeleton className="h-6 w-40" />
        <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_400px]">
          <div className="space-y-4">
            {Array.from({ length: 4 }).map((_, index) => (
              <Skeleton key={index} className="h-24 w-full" />
            ))}
          </div>
          <Skeleton className="h-96" />
        </div>
      </div>
    );
  }

  if (summaryQuery.isError && !cart) {
    return (
      <div className="container-luxe py-16">
        <ErrorState
          message={summaryQuery.error instanceof Error ? summaryQuery.error.message : undefined}
          onRetry={() => void summaryQuery.refetch()}
        />
      </div>
    );
  }

  if (!placed && (!cart || cart.items.length === 0)) {
    return (
      <div className="container-luxe py-14">
        <EmptyState
          title="There is nothing to check out yet."
          description="Add a few pieces to your bag and return when you are ready."
          action={
            <Button asChild variant="outline">
              <Link href="/shop">Discover the collection</Link>
            </Button>
          }
        />
      </div>
    );
  }

  return (
    <>
      <div className="border-b border-line bg-ivory">
        <div className="container-luxe flex items-center justify-between py-4">
          <Breadcrumbs items={[{ label: "Shopping bag", href: "/cart" }, { label: "Checkout" }]} />
          <Link
            href="/cart"
            className="inline-flex items-center gap-1.5 text-[10px] uppercase tracking-[0.16em] text-stone transition-colors hover:text-ink"
          >
            <ArrowLeft className="h-3 w-3" /> Back to bag
          </Link>
        </div>
      </div>

      <div className="container-luxe py-10 md:py-14">
        <p className="eyebrow mb-3">Secure checkout</p>
        <h1 className="font-serif text-4xl text-ink">Complete your order</h1>
        <p className="mt-2 max-w-xl text-[13px] leading-relaxed text-stone">
          {isAuthenticated
            ? "Your details are saved to your account. Review everything before placing the order."
            : "Check out as a guest, or sign in to use your saved details and follow your orders."}
        </p>

        <form onSubmit={submit} className="mt-8 grid gap-10 lg:grid-cols-[1fr_400px] lg:gap-14">
          <div className="space-y-10">
            <section>
              <SectionTitle step="01" title="Contact" description="Where we can reach you about this order." />
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <Field label="Full name" htmlFor="customer_name" error={fieldError("customer_name")} className="sm:col-span-2">
                  <Input
                    id="customer_name"
                    autoComplete="name"
                    value={fields.customer_name}
                    onChange={update("customer_name")}
                    required
                  />
                </Field>
                <Field label="Email" htmlFor="email" error={fieldError("email")}>
                  <Input
                    id="email"
                    type="email"
                    autoComplete="email"
                    value={fields.email}
                    onChange={update("email")}
                    required
                  />
                </Field>
                <Field label="Phone" htmlFor="phone" error={fieldError("phone")} hint="For delivery coordination.">
                  <Input
                    id="phone"
                    type="tel"
                    autoComplete="tel"
                    value={fields.phone}
                    onChange={update("phone")}
                    required
                  />
                </Field>
              </div>
              {!isAuthenticated ? (
                <p className="mt-3 text-[12px] text-stone">
                  Have an account?{" "}
                  <Link href="/login?redirect=/checkout" className="text-ink underline underline-offset-4 hover:text-gold">
                    Sign in
                  </Link>{" "}
                  for a faster checkout.
                </p>
              ) : null}
            </section>

            <section>
              <SectionTitle step="02" title="Delivery address" description="We deliver across Syria and selected nearby areas." />
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <Field label="Address" htmlFor="line1" error={fieldError("line1")} className="sm:col-span-2">
                  <Input
                    id="line1"
                    autoComplete="address-line1"
                    value={fields.line1}
                    onChange={update("line1")}
                    required
                  />
                </Field>
                <Field label="Apartment, building, floor" htmlFor="line2" error={fieldError("line2")} className="sm:col-span-2">
                  <Input id="line2" autoComplete="address-line2" value={fields.line2} onChange={update("line2")} />
                </Field>
                <Field label="City" htmlFor="city" error={fieldError("city")}>
                  <Input id="city" autoComplete="address-level2" value={fields.city} onChange={update("city")} required />
                </Field>
                <Field label="Area / neighbourhood" htmlFor="area" error={fieldError("area")}>
                  <Input id="area" autoComplete="address-level3" value={fields.area} onChange={update("area")} />
                </Field>
                <Field label="Country" htmlFor="country" error={fieldError("country")} className="sm:col-span-2">
                  <Input id="country" autoComplete="country-name" value={fields.country} onChange={update("country")} />
                </Field>
                <Field
                  label="Delivery notes (optional)"
                  htmlFor="instructions"
                  error={fieldError("instructions")}
                  className="sm:col-span-2"
                >
                  <Textarea
                    id="instructions"
                    className="min-h-20"
                    placeholder="Landmark, preferred delivery window, gate code…"
                    value={fields.instructions}
                    onChange={update("instructions")}
                  />
                </Field>
              </div>
            </section>

            <section>
              <SectionTitle step="03" title="Payment" description="Choose how you would like to pay." />
              <div className="mt-5 space-y-3">
                {summaryQuery.isLoading ? (
                  <>
                    <Skeleton className="h-16 w-full" />
                    <Skeleton className="h-16 w-full" />
                  </>
                ) : (
                  methods.map((option) => {
                    const active = method === option.key;
                    return (
                      <button
                        type="button"
                        key={option.key}
                        onClick={() => setMethod(option.key)}
                        aria-pressed={active}
                        className={cn(
                          "flex w-full items-start gap-4 border p-4 text-left transition-colors",
                          active ? "border-ink bg-white" : "border-line bg-white/50 hover:border-champagne",
                        )}
                      >
                        <span
                          className={cn(
                            "mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border",
                            active ? "border-ink" : "border-line",
                          )}
                        >
                          {active ? <span className="h-2 w-2 rounded-full bg-ink" /> : null}
                        </span>
                        <span className="flex-1">
                          <span className="flex items-center gap-2 text-[13px] text-ink">
                            {paymentIcons[option.key]}
                            {option.label}
                          </span>
                          <span className="mt-1 block text-[12px] leading-relaxed text-stone">
                            {paymentCopy[option.key]}
                          </span>
                          {active && option.key === "manual" && settings.payment_instructions ? (
                            <span className="mt-2 block whitespace-pre-line border-t border-line pt-2 text-[12px] leading-relaxed text-charcoal">
                              {settings.payment_instructions}
                            </span>
                          ) : null}
                        </span>
                      </button>
                    );
                  })
                )}
                {!summaryQuery.isLoading && methods.length === 0 ? (
                  <p className="border border-line bg-ivory p-4 text-[12px] text-stone">
                    Payment will be arranged with you directly after ordering.
                  </p>
                ) : null}
              </div>

              <Field label="Order notes (optional)" htmlFor="notes" error={fieldError("notes")} className="mt-5">
                <Textarea
                  id="notes"
                  className="min-h-20"
                  placeholder="A gift message, a preferred time…"
                  value={fields.notes}
                  onChange={update("notes")}
                />
              </Field>

              {isAuthenticated ? (
                <label className="mt-5 flex cursor-pointer items-center gap-3 text-[12px] text-charcoal">
                  <Checkbox
                    checked={saveAddress}
                    onCheckedChange={(value) => setSaveAddress(value === true)}
                    aria-label="Save this address to my account"
                  />
                  Save this address to my account
                </label>
              ) : null}
            </section>
          </div>

          <aside className="lg:sticky lg:top-28 lg:self-start">
            <div className="border border-line bg-ivory p-6">
              <h2 className="font-serif text-xl text-ink">Your order</h2>

              <ul className="no-scrollbar mt-4 max-h-72 space-y-4 overflow-y-auto pr-1">
                {(cart?.items ?? []).map((item) => (
                  <li key={item.id} className="flex gap-3">
                    <div className="relative h-20 w-14 shrink-0 overflow-hidden bg-sand">
                      {item.image ? (
                        <Image src={item.image} alt={item.name} fill sizes="56px" className="object-cover" />
                      ) : null}
                      <span className="absolute bottom-0 right-0 bg-ink/80 px-1.5 py-0.5 text-[10px] text-cream">
                        ×{item.quantity}
                      </span>
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-serif text-[15px] leading-snug text-ink">{item.name}</p>
                      {item.variant ? (
                        <p className="mt-0.5 text-[10px] uppercase tracking-[0.12em] text-stone">{item.variant}</p>
                      ) : null}
                      <p className="mt-1 text-[12px] text-charcoal">{formatMoney(item.line_total, symbol)}</p>
                    </div>
                  </li>
                ))}
              </ul>

              <div className="mt-5 space-y-2.5 border-t border-line pt-5 text-[13px]">
                <div className="flex justify-between">
                  <span className="text-stone">Subtotal</span>
                  <span>{formatMoney(cart?.subtotal ?? 0, symbol)}</span>
                </div>
                {cart?.discount ? (
                  <div className="flex justify-between text-rose">
                    <span>Discount {cart.coupon ? `(${cart.coupon.code})` : ""}</span>
                    <span>−{formatMoney(cart.discount, symbol)}</span>
                  </div>
                ) : null}
                <div className="flex justify-between">
                  <span className="text-stone">Delivery</span>
                  <span>{cart?.shipping_fee ? formatMoney(cart.shipping_fee, symbol) : "Complimentary"}</span>
                </div>
                {cart?.tax ? (
                  <div className="flex justify-between">
                    <span className="text-stone">Tax</span>
                    <span>{formatMoney(cart.tax, symbol)}</span>
                  </div>
                ) : null}
                <div className="flex justify-between border-t border-line pt-3 text-base text-ink">
                  <span>Total</span>
                  <span>{formatMoney(cart?.total ?? 0, symbol)}</span>
                </div>
              </div>

              <Button type="submit" size="lg" className="mt-5 w-full" loading={busy}>
                Place order · {formatMoney(cart?.total ?? 0, symbol)}
              </Button>

              <p className="mt-3 flex items-center justify-center gap-1.5 text-[10px] uppercase tracking-[0.12em] text-stone">
                <ShieldCheck className="h-3.5 w-3.5 text-gold" /> Secure checkout
              </p>
              <p className="mt-4 text-center text-[11px] leading-relaxed text-stone">
                By placing this order you agree to our{" "}
                <Link href="/pages/terms-conditions" className="underline underline-offset-4 hover:text-ink">
                  terms
                </Link>{" "}
                and{" "}
                <Link href="/pages/privacy-policy" className="underline underline-offset-4 hover:text-ink">
                  privacy policy
                </Link>
                .
              </p>
            </div>
          </aside>
        </form>
      </div>
    </>
  );
}

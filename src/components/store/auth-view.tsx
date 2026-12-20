"use client";

import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Eye, EyeOff } from "lucide-react";
import { toast } from "sonner";
import { useAuth, useSettings } from "@/components/providers";
import { ApiError } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/form";

const editorial =
  "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=1200&q=80";

export function AuthView({ mode }: { mode: "login" | "register" }) {
  const router = useRouter();
  const settings = useSettings();
  const { login, register, isAuthenticated, loading } = useAuth();

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    password_confirmation: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [errors, setErrors] = useState<Record<string, string[]>>({});
  const [redirect, setRedirect] = useState("/account");

  const isLogin = mode === "login";

  useEffect(() => {
    const target = new URLSearchParams(window.location.search).get("redirect");
    if (target && target.startsWith("/") && !target.startsWith("//")) setRedirect(target);
  }, []);

  useEffect(() => {
    if (!loading && isAuthenticated && !busy) router.replace(redirect);
  }, [loading, isAuthenticated, busy, redirect, router]);

  const update =
    (key: keyof typeof form) => (event: ChangeEvent<HTMLInputElement>) =>
      setForm((current) => ({ ...current, [key]: event.target.value }));

  const fieldError = (name: string) => errors[name]?.[0] ?? null;

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setErrors({});

    try {
      if (isLogin) {
        await login(form.email.trim(), form.password);
        toast.success("Welcome back.");
      } else {
        await register({
          name: form.name.trim(),
          email: form.email.trim(),
          phone: form.phone.trim() || undefined,
          password: form.password,
          password_confirmation: form.password_confirmation,
        });
        toast.success("Your account is ready.");
      }
    } catch (error) {
      if (error instanceof ApiError && error.errors) setErrors(error.errors);
      toast.error(error instanceof Error ? error.message : "We could not sign you in.");
    } finally {
      setBusy(false);
    }
  }

  const switchHref =
    redirect === "/account"
      ? isLogin
        ? "/register"
        : "/login"
      : `${isLogin ? "/register" : "/login"}?redirect=${encodeURIComponent(redirect)}`;

  return (
    <div className="container-luxe py-10 md:py-16">
      <div className="mx-auto grid max-w-5xl overflow-hidden border border-line bg-cream lg:grid-cols-[1.05fr_1fr]">
        <div className="relative hidden min-h-[620px] lg:block">
          <Image src={editorial} alt="Lingerie Queen editorial" fill sizes="(max-width: 1024px) 0px, 50vw" className="object-cover" priority />
          <div className="absolute inset-0 bg-gradient-to-t from-ink/75 via-ink/15 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 p-10 text-cream">
            <p className="text-[10px] uppercase tracking-[0.3em] text-cream/70">Lingerie Queen</p>
            <p className="mt-3 font-serif text-3xl leading-snug">Pieces made to feel like you.</p>
            <p className="mt-3 max-w-xs text-[12px] leading-relaxed text-cream/70">
              Save the pieces you love, follow your orders and check out in a moment.
            </p>
          </div>
        </div>

        <div className="px-6 py-10 sm:px-10 md:py-14">
          <p className="eyebrow">{isLogin ? "Welcome back" : "Join the house"}</p>
          <h1 className="mt-3 font-serif text-4xl leading-tight text-ink">
            {isLogin ? "Sign in to your account" : "Create your account"}
          </h1>
          <p className="mt-3 text-[13px] leading-relaxed text-stone">
            {isLogin
              ? "Your orders, saved addresses and wishlist await."
              : "A few details and your Lingerie Queen experience is ready."}
          </p>

          <form onSubmit={submit} className="mt-7 space-y-4">
            {!isLogin ? (
              <Field label="Full name" htmlFor="name" error={fieldError("name")}>
                <Input id="name" autoComplete="name" value={form.name} onChange={update("name")} required />
              </Field>
            ) : null}

            <Field label="Email" htmlFor="email" error={fieldError("email")}>
              <Input
                id="email"
                type="email"
                autoComplete="email"
                value={form.email}
                onChange={update("email")}
                required
              />
            </Field>

            {!isLogin ? (
              <Field label="Phone (optional)" htmlFor="phone" error={fieldError("phone")}>
                <Input id="phone" type="tel" autoComplete="tel" value={form.phone} onChange={update("phone")} />
              </Field>
            ) : null}

            <Field label="Password" htmlFor="password" error={fieldError("password")}>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete={isLogin ? "current-password" : "new-password"}
                  value={form.password}
                  onChange={update("password")}
                  className="pr-11"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((value) => !value)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-stone transition-colors hover:text-ink"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </Field>

            {!isLogin ? (
              <Field
                label="Confirm password"
                htmlFor="password_confirmation"
                error={fieldError("password_confirmation")}
              >
                <Input
                  id="password_confirmation"
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
                  value={form.password_confirmation}
                  onChange={update("password_confirmation")}
                  required
                />
              </Field>
            ) : null}

            <Button type="submit" size="lg" className="mt-2 w-full" loading={busy}>
              {isLogin ? "Sign in" : "Create account"}
              {!busy ? <ArrowRight className="h-4 w-4" /> : null}
            </Button>
          </form>

          <p className="mt-6 text-center text-[12px] text-stone">
            {isLogin ? "New to Lingerie Queen?" : "Already have an account?"}{" "}
            <Link href={switchHref} className="text-ink underline underline-offset-4 hover:text-gold">
              {isLogin ? "Create an account" : "Sign in"}
            </Link>
          </p>

          {isLogin ? (
            <p className="mt-3 text-center text-[11px] leading-relaxed text-stone">
              Forgot your password? Write to{" "}
              <a href={`mailto:${settings.email ?? "info@lingeriequeen.com"}`} className="underline underline-offset-4">
                {settings.email ?? "info@lingeriequeen.com"}
              </a>{" "}
              and we will help.
            </p>
          ) : (
            <p className="mt-3 text-center text-[11px] leading-relaxed text-stone">
              By joining you agree to our{" "}
              <Link href="/pages/terms-conditions" className="underline underline-offset-4 hover:text-ink">
                terms
              </Link>{" "}
              and{" "}
              <Link href="/pages/privacy-policy" className="underline underline-offset-4 hover:text-ink">
                privacy policy
              </Link>
              .
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

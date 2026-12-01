"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, KeyRound, Mail, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { useAdminAuth } from "./admin-auth";
import { AdminInput } from "./admin-ui";
import { Label } from "@/components/ui/form";
import { Button } from "@/components/ui/button";
import { ApiError } from "@/lib/api";

export function AdminLoginView() {
  const { login, user, loading } = useAdminAuth();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!loading && user) router.replace("/admin");
  }, [loading, user, router]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      await login(email.trim(), password);
      toast.success("Welcome back to the studio.");
      router.replace("/admin");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "We could not sign you in. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="flex min-h-screen bg-admin-bg text-admin-text">
      <aside className="relative hidden w-1/2 flex-col justify-between overflow-hidden bg-[#14110f] p-12 lg:flex">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-45"
          style={{
            backgroundImage:
              "url(https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=1400&q=80)",
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#14110f] via-[#14110f]/50 to-transparent" />
        <div className="relative">
          <span className="font-serif text-2xl tracking-[0.18em] text-[#f8f4ee]">Lingerie Queen</span>
          <span className="ml-3 rounded-full border border-white/25 px-2 py-0.5 text-[9px] uppercase tracking-[0.18em] text-white/70">
            Studio
          </span>
        </div>
        <div className="relative max-w-md">
          <p className="text-[11px] uppercase tracking-[0.24em] text-[#c6a878]">Console</p>
          <h1 className="mt-3 font-serif text-4xl leading-tight text-[#f8f4ee]">
            Every piece, every order, in one considered place.
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-white/65">
            Manage the catalogue, fulfil orders, curate the storefront and keep the house running — all from the Lingerie
            Queen studio.
          </p>
        </div>
        <div className="relative flex items-center gap-2 text-[11px] text-white/50">
          <ShieldCheck className="h-4 w-4" />
          Role-based access · Session secured with personal tokens
        </div>
      </aside>

      <main className="flex w-full flex-col justify-center px-6 py-12 sm:px-12 lg:w-1/2 lg:px-20">
        <div className="mx-auto w-full max-w-sm">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.16em] text-admin-muted transition-colors hover:text-admin-text"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Storefront
          </Link>

          <div className="mt-8 lg:hidden">
            <span className="font-serif text-2xl tracking-[0.3em] text-admin-text">MUSE</span>
            <span className="ml-2 text-[10px] uppercase tracking-[0.18em] text-admin-muted">Studio</span>
          </div>

          <h2 className="mt-6 text-2xl font-semibold tracking-tight text-admin-text">Sign in to the studio</h2>
          <p className="mt-1.5 text-sm text-admin-muted">
            Use your MUSE admin credentials. Access is limited to authorised team members.
          </p>

          <form className="mt-8 space-y-4" onSubmit={handleSubmit}>
            <div>
              <Label htmlFor="admin-email" className="text-admin-muted">
                Email
              </Label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-admin-muted" />
                <AdminInput
                  id="admin-email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="you@shopmuse.com"
                  className="pl-9"
                />
              </div>
            </div>

            <div>
              <Label htmlFor="admin-password" className="text-admin-muted">
                Password
              </Label>
              <div className="relative">
                <KeyRound className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-admin-muted" />
                <AdminInput
                  id="admin-password"
                  type="password"
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="••••••••"
                  className="pl-9"
                />
              </div>
            </div>

            {error ? (
              <p className="rounded-md border border-danger/30 bg-danger/10 px-3 py-2 text-xs text-danger">{error}</p>
            ) : null}

            <Button type="submit" variant="admin" size="md" className="w-full" loading={submitting}>
              Enter studio <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </form>

          <p className="mt-8 text-[11px] leading-relaxed text-admin-muted">
            Seeded access: <span className="text-admin-text">admin@shopmuse.com</span> ·{" "}
            <span className="text-admin-text">Muse!Admin2026</span>. Change these credentials in production via the
            backend environment.
          </p>
        </div>
      </main>
    </div>
  );
}

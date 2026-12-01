"use client";

import { useState, type FormEvent } from "react";
import { ArrowRight } from "lucide-react";
import { toast } from "sonner";
import { store } from "@/lib/api";
import { cn } from "@/lib/utils";

export function NewsletterForm({ className, compact = false }: { className?: string; compact?: boolean }) {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!email.trim()) return;
    setLoading(true);
    try {
      const result = await store.post<null>("/newsletter", { email: email.trim() });
      toast.success(result.message);
      setEmail("");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={submit} className={cn("flex items-center gap-3 border-b border-ink/25 pb-2", className)}>
      <input
        type="email"
        required
        value={email}
        onChange={(event) => setEmail(event.target.value)}
        placeholder="Your email address"
        aria-label="Email address"
        className={cn(
          "min-w-0 flex-1 bg-transparent outline-none placeholder:text-stone/70",
          compact ? "h-9 text-sm" : "h-11 text-sm",
        )}
      />
      <button
        type="submit"
        disabled={loading}
        className="group flex items-center gap-2 whitespace-nowrap text-[10px] uppercase tracking-[0.2em] text-ink transition-colors hover:text-gold disabled:opacity-50"
      >
        {loading ? "Joining" : "Join"}
        <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
      </button>
    </form>
  );
}

"use client";

import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { MapPin, Pencil, Plus, Star, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { useAddresses } from "@/lib/hooks";
import { ApiError, store } from "@/lib/api";
import type { CustomerAddress } from "@/lib/types";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Field, Input, Textarea } from "@/components/ui/form";
import { Checkbox } from "@/components/ui/toggle";
import {
  ConfirmDialog,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { EmptyState, Skeleton } from "@/components/ui/misc";

interface AddressFields {
  label: string;
  full_name: string;
  phone: string;
  line1: string;
  line2: string;
  city: string;
  area: string;
  postal_code: string;
  country: string;
  instructions: string;
  is_default: boolean;
}

const emptyAddress: AddressFields = {
  label: "",
  full_name: "",
  phone: "",
  line1: "",
  line2: "",
  city: "",
  area: "",
  postal_code: "",
  country: "Lebanon",
  instructions: "",
  is_default: false,
};

function toFields(address?: CustomerAddress | null): AddressFields {
  if (!address) return emptyAddress;
  return {
    label: address.label ?? "",
    full_name: address.full_name,
    phone: address.phone,
    line1: address.line1,
    line2: address.line2 ?? "",
    city: address.city,
    area: address.area ?? "",
    postal_code: address.postal_code ?? "",
    country: address.country ?? "Lebanon",
    instructions: address.instructions ?? "",
    is_default: Boolean(address.is_default),
  };
}

function AddressDialog({
  open,
  onOpenChange,
  address,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  address: CustomerAddress | null;
}) {
  const queryClient = useQueryClient();
  const [form, setForm] = useState<AddressFields>(() => toFields(address));
  const [errors, setErrors] = useState<Record<string, string[]>>({});
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (open) {
      setForm(toFields(address));
      setErrors({});
    }
  }, [open, address]);

  const update =
    (key: keyof AddressFields) => (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      setForm((current) => ({ ...current, [key]: event.target.value }));

  const fieldError = (name: keyof AddressFields) => errors[name]?.[0] ?? null;

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setErrors({});

    const payload = {
      ...form,
      label: form.label.trim() || null,
      line2: form.line2.trim() || null,
      area: form.area.trim() || null,
      postal_code: form.postal_code.trim() || null,
      instructions: form.instructions.trim() || null,
      country: form.country.trim() || "Lebanon",
    };

    try {
      if (address) {
        const result = await store.put<CustomerAddress>(`/addresses/${address.id}`, payload);
        toast.success(result.message);
      } else {
        const result = await store.post<CustomerAddress>("/addresses", payload);
        toast.success(result.message);
      }
      await queryClient.invalidateQueries({ queryKey: ["addresses"] });
      onOpenChange(false);
    } catch (error) {
      if (error instanceof ApiError && error.errors) setErrors(error.errors);
      toast.error(error instanceof Error ? error.message : "Could not save this address.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{address ? "Edit address" : "Add an address"}</DialogTitle>
          <DialogDescription>We use this for delivery. You can save more than one.</DialogDescription>
        </DialogHeader>

        <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
          <Field label="Label (optional)" htmlFor="label" className="sm:col-span-2">
            <Input id="label" placeholder="Home, office…" value={form.label} onChange={update("label")} />
          </Field>
          <Field label="Full name" htmlFor="full_name" error={fieldError("full_name")}>
            <Input id="full_name" autoComplete="name" value={form.full_name} onChange={update("full_name")} required />
          </Field>
          <Field label="Phone" htmlFor="phone" error={fieldError("phone")}>
            <Input id="phone" type="tel" autoComplete="tel" value={form.phone} onChange={update("phone")} required />
          </Field>
          <Field label="Address" htmlFor="line1" error={fieldError("line1")} className="sm:col-span-2">
            <Input id="line1" autoComplete="address-line1" value={form.line1} onChange={update("line1")} required />
          </Field>
          <Field label="Apartment, building, floor" htmlFor="line2" error={fieldError("line2")} className="sm:col-span-2">
            <Input id="line2" autoComplete="address-line2" value={form.line2} onChange={update("line2")} />
          </Field>
          <Field label="City" htmlFor="city" error={fieldError("city")}>
            <Input id="city" autoComplete="address-level2" value={form.city} onChange={update("city")} required />
          </Field>
          <Field label="Area / neighbourhood" htmlFor="area" error={fieldError("area")}>
            <Input id="area" autoComplete="address-level3" value={form.area} onChange={update("area")} />
          </Field>
          <Field label="Postal code" htmlFor="postal_code" error={fieldError("postal_code")}>
            <Input id="postal_code" autoComplete="postal-code" value={form.postal_code} onChange={update("postal_code")} />
          </Field>
          <Field label="Country" htmlFor="country" error={fieldError("country")}>
            <Input id="country" autoComplete="country-name" value={form.country} onChange={update("country")} />
          </Field>
          <Field label="Delivery instructions" htmlFor="instructions" error={fieldError("instructions")} className="sm:col-span-2">
            <Textarea
              id="instructions"
              className="min-h-20"
              placeholder="Landmark, preferred time…"
              value={form.instructions}
              onChange={update("instructions")}
            />
          </Field>

          <label className="flex cursor-pointer items-center gap-3 text-[12px] text-charcoal sm:col-span-2">
            <Checkbox
              checked={form.is_default}
              onCheckedChange={(value) => setForm((current) => ({ ...current, is_default: value === true }))}
              aria-label="Use as default address"
            />
            Use as my default address
          </label>

          <DialogFooter className="sm:col-span-2">
            <Button type="button" variant="ghost" onClick={() => onOpenChange(false)} disabled={busy}>
              Cancel
            </Button>
            <Button type="submit" loading={busy}>
              {address ? "Save changes" : "Save address"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function AccountAddresses() {
  const queryClient = useQueryClient();
  const addresses = useAddresses();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<CustomerAddress | null>(null);
  const [removing, setRemoving] = useState<CustomerAddress | null>(null);

  const remove = useMutation({
    mutationFn: async (id: number) => store.delete(`/addresses/${id}`),
    onSuccess: (result) => {
      toast.success(result.message);
      setRemoving(null);
      void queryClient.invalidateQueries({ queryKey: ["addresses"] });
    },
    onError: (error: Error) => toast.error(error.message),
  });

  const makeDefault = useMutation({
    mutationFn: async (address: CustomerAddress) =>
      store.put(`/addresses/${address.id}`, { ...address, is_default: true }),
    onSuccess: (result) => {
      toast.success(result.message);
      void queryClient.invalidateQueries({ queryKey: ["addresses"] });
    },
    onError: (error: Error) => toast.error(error.message),
  });

  function openNew() {
    setEditing(null);
    setDialogOpen(true);
  }

  function openEdit(address: CustomerAddress) {
    setEditing(address);
    setDialogOpen(true);
  }

  const list = addresses.data ?? [];

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="font-serif text-2xl text-ink">Addresses</h2>
          <p className="mt-1 text-[11px] uppercase tracking-[0.14em] text-stone">Saved delivery destinations</p>
        </div>
        <Button size="sm" onClick={openNew}>
          <Plus className="h-3.5 w-3.5" /> Add address
        </Button>
      </div>

      {addresses.isLoading ? (
        <div className="mt-5 grid gap-4 md:grid-cols-2">
          <Skeleton className="h-48 w-full" />
          <Skeleton className="h-48 w-full" />
        </div>
      ) : list.length === 0 ? (
        <div className="mt-5 border border-dashed border-line bg-cream/60">
          <EmptyState
            title="No addresses saved."
            description="Add one now so checkout takes a moment next time."
            action={
              <Button variant="outline" onClick={openNew}>
                Add your first address
              </Button>
            }
            className="py-12"
          />
        </div>
      ) : (
        <div className="mt-5 grid gap-4 md:grid-cols-2">
          {list.map((address) => (
            <div
              key={address.id}
              className={cn(
                "flex flex-col border bg-ivory p-5",
                address.is_default ? "border-champagne" : "border-line",
              )}
            >
              <div className="flex items-start justify-between gap-3">
                <p className="flex items-center gap-2 text-[10px] uppercase tracking-[0.14em] text-stone">
                  <MapPin className="h-3.5 w-3.5 text-gold" />
                  {address.label || "Address"}
                </p>
                {address.is_default ? (
                  <span className="flex items-center gap-1 bg-champagne/20 px-2 py-0.5 text-[9px] uppercase tracking-[0.12em] text-gold">
                    <Star className="h-2.5 w-2.5" /> Default
                  </span>
                ) : null}
              </div>
              <address className="mt-3 flex-1 space-y-0.5 text-[13px] not-italic leading-relaxed text-charcoal">
                <p className="text-ink">{address.full_name}</p>
                <p>{address.line1}</p>
                {address.line2 ? <p>{address.line2}</p> : null}
                <p>{[address.area, address.city].filter(Boolean).join(", ")}</p>
                <p>{[address.postal_code, address.country ?? "Lebanon"].filter(Boolean).join(" · ")}</p>
                <p className="pt-1 text-stone">{address.phone}</p>
              </address>
              <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-line pt-3">
                <button
                  type="button"
                  onClick={() => openEdit(address)}
                  className="inline-flex items-center gap-1 text-[10px] uppercase tracking-[0.12em] text-stone hover:text-ink"
                >
                  <Pencil className="h-3 w-3" /> Edit
                </button>
                {!address.is_default ? (
                  <button
                    type="button"
                    onClick={() => makeDefault.mutate(address)}
                    className="inline-flex items-center gap-1 text-[10px] uppercase tracking-[0.12em] text-stone hover:text-ink"
                  >
                    <Star className="h-3 w-3" /> Make default
                  </button>
                ) : null}
                <button
                  type="button"
                  onClick={() => setRemoving(address)}
                  className="ml-auto inline-flex items-center gap-1 text-[10px] uppercase tracking-[0.12em] text-stone hover:text-danger"
                >
                  <Trash2 className="h-3 w-3" /> Remove
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <AddressDialog open={dialogOpen} onOpenChange={setDialogOpen} address={editing} />

      <ConfirmDialog
        open={Boolean(removing)}
        onOpenChange={(open) => !open && setRemoving(null)}
        title="Remove this address?"
        description="You can add it again at any time."
        confirmLabel="Remove address"
        loading={remove.isPending}
        onConfirm={() => removing && remove.mutate(removing.id)}
      />
    </div>
  );
}

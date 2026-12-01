"use client";

import { useMemo, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { AlertTriangle, Check, RotateCcw, Save } from "lucide-react";
import { toast } from "sonner";
import { admin, ApiError } from "@/lib/api";
import { useAdminItem, useRefreshAdmin } from "@/lib/admin";
import { Button } from "@/components/ui/button";
import { AdminField } from "@/components/ui/form";
import { AdminPageHeader, AdminPanel } from "@/components/ui/table";
import { cn } from "@/lib/utils";
import {
  AdminError,
  AdminImageField,
  AdminInput,
  AdminSelect,
  AdminTextarea,
  AdminToggleField,
} from "./admin-ui";

type FieldKind = "text" | "textarea" | "number" | "toggle" | "image" | "select";

interface FieldDef {
  key: string;
  label: string;
  kind: FieldKind;
  hint?: string;
  placeholder?: string;
  options?: { value: string; label: string }[];
}

interface GroupDef {
  key: string;
  label: string;
  description: string;
  fields: FieldDef[];
}

interface SettingsPayload {
  settings: Record<string, string | null>;
  groups: Record<string, string[]>;
}

const DESCRIPTION =
  "The details that shape every page — identity, delivery, payments and the words in between.";

const GROUPS: GroupDef[] = [
  {
    key: "general",
    label: "General",
    description: "The name, mark and voice of the house.",
    fields: [
      { key: "store_name", label: "Store name", kind: "text", placeholder: "MUSE" },
      { key: "tagline", label: "Tagline", kind: "text", placeholder: "A little more you." },
      { key: "logo", label: "Logo", kind: "image", hint: "Used in the header and footer." },
      { key: "favicon", label: "Favicon", kind: "image", hint: "Square, at least 512px." },
    ],
  },
  {
    key: "contact",
    label: "Contact",
    description: "How clients reach the atelier.",
    fields: [
      { key: "email", label: "Email", kind: "text", placeholder: "hello@shopmuse.com" },
      { key: "phone", label: "Phone", kind: "text", placeholder: "+961 1 234 567" },
      {
        key: "whatsapp",
        label: "WhatsApp",
        kind: "text",
        hint: "Used for order confirmations.",
        placeholder: "+961 70 000 000",
      },
      { key: "address", label: "Address", kind: "textarea", placeholder: "Mar Mikhael, Beirut, Lebanon" },
    ],
  },
  {
    key: "social",
    label: "Social",
    description: "Where to find MUSE elsewhere.",
    fields: [
      { key: "instagram", label: "Instagram", kind: "text", placeholder: "@shopmuse" },
      { key: "instagram_handle", label: "Instagram handle", kind: "text", placeholder: "shopmuse" },
      { key: "facebook", label: "Facebook", kind: "text", placeholder: "https://facebook.com/shopmuse" },
      { key: "tiktok", label: "TikTok", kind: "text", placeholder: "https://tiktok.com/@shopmuse" },
      { key: "pinterest", label: "Pinterest", kind: "text", placeholder: "https://pinterest.com/shopmuse" },
    ],
  },
  {
    key: "commerce",
    label: "Commerce",
    description: "Currency, delivery and tax behaviour at checkout.",
    fields: [
      {
        key: "currency",
        label: "Currency",
        kind: "select",
        options: [
          { value: "USD", label: "USD — US dollar" },
          { value: "LBP", label: "LBP — Lebanese pound" },
          { value: "EUR", label: "EUR — Euro" },
        ],
      },
      { key: "currency_symbol", label: "Currency symbol", kind: "text", placeholder: "$" },
      { key: "lbp_rate", label: "LBP exchange rate", kind: "number", hint: "1 USD in LBP, shown as an estimate." },
      { key: "shipping_fee", label: "Standard shipping fee", kind: "number", hint: "In the store currency." },
      { key: "free_shipping_threshold", label: "Free shipping over", kind: "number", hint: "Set 0 to disable." },
      { key: "tax_rate", label: "Tax rate (%)", kind: "number", hint: "Set 0 to disable." },
    ],
  },
  {
    key: "payments",
    label: "Payments",
    description: "Choose how clients can pay.",
    fields: [
      { key: "cod_enabled", label: "Cash on delivery", kind: "toggle", hint: "Offer COD across Lebanon." },
      {
        key: "manual_payment_enabled",
        label: "Manual payment",
        kind: "toggle",
        hint: "Bank transfer or Whish, confirmed by your team.",
      },
      {
        key: "online_payment_enabled",
        label: "Online payment",
        kind: "toggle",
        hint: "Reserved for a future card gateway.",
      },
      { key: "manual_payment_label", label: "Manual payment label", kind: "text", placeholder: "Bank transfer / Whish" },
      { key: "payment_instructions", label: "Payment instructions", kind: "textarea", hint: "Shown on the success page." },
    ],
  },
  {
    key: "content",
    label: "Content",
    description: "Announcements and the words in the footer.",
    fields: [
      { key: "announcement", label: "Announcement bar", kind: "textarea", hint: "Leave blank to hide the bar." },
      { key: "newsletter_enabled", label: "Newsletter signup", kind: "toggle", hint: "Show the signup in the footer." },
      { key: "footer_text", label: "Footer text", kind: "textarea" },
      { key: "about_short", label: "Short about", kind: "textarea", hint: "Used on the homepage and footer." },
    ],
  },
  {
    key: "seo",
    label: "SEO",
    description: "How MUSE appears in search results.",
    fields: [
      { key: "seo_title", label: "Default title", kind: "text" },
      { key: "seo_description", label: "Default description", kind: "textarea" },
    ],
  },
  {
    key: "system",
    label: "System",
    description: "Storefront availability and maintenance messaging.",
    fields: [
      {
        key: "maintenance_mode",
        label: "Maintenance mode",
        kind: "toggle",
        hint: "Takes the storefront offline for shoppers.",
      },
      { key: "maintenance_message", label: "Maintenance message", kind: "textarea" },
    ],
  },
];

function humanize(key: string) {
  return key
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

function isOn(value?: string | null) {
  return value === "1" || value === "true" || value === "on";
}

function buildGroups(available: Record<string, string[]>): GroupDef[] {
  const known = GROUPS.filter((group) => (available[group.key] ?? []).length > 0);
  const extras = Object.keys(available)
    .filter((key) => !GROUPS.some((group) => group.key === key))
    .map<GroupDef>((key) => ({
      key,
      label: humanize(key),
      description: "Additional settings.",
      fields: (available[key] ?? []).map<FieldDef>((fieldKey) => ({
        key: fieldKey,
        label: humanize(fieldKey),
        kind: fieldKey.endsWith("_enabled") || fieldKey.endsWith("_mode") ? "toggle" : "text",
      })),
    }));
  return [...known, ...extras];
}

export function SettingsView() {
  const settingsQuery = useAdminItem<SettingsPayload>("settings", "/admin/settings");
  const loaded = settingsQuery.data?.data;

  if (settingsQuery.isError) {
    return (
      <div className="space-y-5">
        <AdminPageHeader eyebrow="System" title="Settings" description={DESCRIPTION} />
        <AdminPanel>
          <AdminError message="We could not load settings." onRetry={() => void settingsQuery.refetch()} />
        </AdminPanel>
      </div>
    );
  }

  if (!loaded) {
    return (
      <div className="space-y-5">
        <AdminPageHeader eyebrow="System" title="Settings" description={DESCRIPTION} />
        <AdminPanel>
          <div className="grid gap-5 lg:grid-cols-[220px_minmax(0,1fr)]">
            <div className="space-y-1.5">
              {Array.from({ length: 8 }).map((_, index) => (
                <div key={index} className="h-9 animate-pulse rounded-md bg-admin-soft" />
              ))}
            </div>
            <div className="space-y-5">
              {Array.from({ length: 5 }).map((_, index) => (
                <div key={index} className="space-y-2">
                  <div className="h-3 w-24 animate-pulse rounded bg-admin-soft" />
                  <div className="h-10 w-full animate-pulse rounded bg-admin-soft" />
                </div>
              ))}
            </div>
          </div>
        </AdminPanel>
      </div>
    );
  }

  const initial: Record<string, string> = {};
  for (const [key, value] of Object.entries(loaded.settings ?? {})) {
    initial[key] = value ?? "";
  }

  return <SettingsEditor initial={initial} available={loaded.groups ?? {}} />;
}

function SettingsEditor({
  initial,
  available,
}: {
  initial: Record<string, string>;
  available: Record<string, string[]>;
}) {
  const refresh = useRefreshAdmin();
  const groups = useMemo(() => buildGroups(available), [available]);

  const [activeGroup, setActiveGroup] = useState(groups[0]?.key ?? "general");
  const [draft, setDraft] = useState(initial);
  const [baseline, setBaseline] = useState(initial);
  const [banner, setBanner] = useState<string | null>(null);

  const currentGroup = groups.find((group) => group.key === activeGroup) ?? groups[0];

  const dirtyKeys = useMemo(
    () => Object.keys(draft).filter((key) => (draft[key] ?? "") !== (baseline[key] ?? "")),
    [draft, baseline],
  );

  const save = useMutation({
    mutationFn: (payload: Record<string, string>) =>
      admin.put<Record<string, string>>("/admin/settings", { settings: payload }),
    onSuccess: (result) => {
      toast.success(result.message);
      setBanner(null);
      setBaseline(draft);
      void refresh("settings");
    },
    onError: (error) => {
      if (error instanceof ApiError) {
        setBanner(error.errors ? Object.values(error.errors).flat()[0] ?? error.message : error.message);
      } else {
        setBanner(error instanceof Error ? error.message : "We could not save settings.");
      }
    },
  });

  function update(key: string, value: string) {
    setDraft((current) => ({ ...current, [key]: value }));
  }

  function submit() {
    setBanner(null);
    const payload: Record<string, string> = {};
    for (const [key, value] of Object.entries(draft)) {
      payload[key] = value ?? "";
    }
    save.mutate(payload);
  }

  function discard() {
    setDraft(baseline);
    setBanner(null);
  }

  const maintenanceOn = isOn(draft.maintenance_mode);

  return (
    <div className="space-y-5">
      <AdminPageHeader
        eyebrow="System"
        title="Settings"
        description={DESCRIPTION}
        action={
          <div className="flex items-center gap-2">
            {dirtyKeys.length > 0 ? (
              <Button variant="adminOutline" size="sm" onClick={discard} disabled={save.isPending}>
                <RotateCcw className="h-3.5 w-3.5" /> Discard
              </Button>
            ) : null}
            <Button
              variant="admin"
              size="sm"
              onClick={submit}
              loading={save.isPending}
              disabled={dirtyKeys.length === 0}
            >
              <Save className="h-3.5 w-3.5" /> Save changes
            </Button>
          </div>
        }
      />

      {maintenanceOn ? (
        <div className="flex items-start gap-3 rounded-lg border border-warning/40 bg-warning/10 px-4 py-3">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-warning" />
          <p className="text-xs leading-relaxed text-admin-text">
            <span className="font-medium">The storefront is currently in maintenance mode.</span>{" "}
            <span className="text-admin-muted">Shoppers will see the maintenance message until you switch it off.</span>
          </p>
        </div>
      ) : null}

      {banner ? (
        <p className="rounded-md border border-danger/30 bg-danger/10 px-3 py-2 text-xs text-danger">{banner}</p>
      ) : null}

      <div className="grid gap-5 lg:grid-cols-[220px_minmax(0,1fr)]">
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <nav className="admin-scroll flex gap-1 overflow-x-auto rounded-lg border border-admin-line bg-admin-panel p-1.5 lg:flex-col lg:overflow-visible">
            {groups.map((group) => {
              const count = group.fields.filter((field) => dirtyKeys.includes(field.key)).length;
              return (
                <button
                  key={group.key}
                  type="button"
                  onClick={() => setActiveGroup(group.key)}
                  className={cn(
                    "flex shrink-0 items-center justify-between gap-2 rounded-md px-3 py-2 text-left text-[13px] transition-colors",
                    group.key === currentGroup?.key
                      ? "bg-admin-accent/15 font-medium text-admin-accent"
                      : "text-admin-muted hover:bg-admin-soft hover:text-admin-text",
                  )}
                >
                  <span>{group.label}</span>
                  {count > 0 ? (
                    <span className="flex h-4 min-w-4 items-center justify-center rounded-full bg-warning/20 px-1 text-[9px] font-medium text-warning">
                      {count}
                    </span>
                  ) : null}
                </button>
              );
            })}
          </nav>
        </aside>

        <div className="min-w-0">
          <AdminPanel className="p-0">
            <header className="border-b border-admin-line px-5 py-4">
              <h2 className="text-sm font-semibold text-admin-text">{currentGroup?.label ?? "Settings"}</h2>
              <p className="mt-0.5 text-xs text-admin-muted">
                {currentGroup?.description ?? "No settings available for this group."}
              </p>
            </header>

            {currentGroup ? (
              <div className="space-y-5 p-5">
                {currentGroup.fields.map((field) => (
                  <SettingField
                    key={field.key}
                    field={field}
                    id={`setting-${field.key}`}
                    value={draft[field.key] ?? ""}
                    onChange={update}
                  />
                ))}
              </div>
            ) : (
              <div className="px-5 py-16 text-center text-sm text-admin-muted">
                Run the settings seeder to populate this store.
              </div>
            )}

            <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-admin-line bg-admin-soft/40 px-5 py-3">
              <p className="text-xs text-admin-muted">
                {dirtyKeys.length === 0
                  ? "Everything is saved."
                  : `${dirtyKeys.length} unsaved ${dirtyKeys.length === 1 ? "change" : "changes"}.`}
              </p>
              <div className="flex items-center gap-2">
                {dirtyKeys.length > 0 ? (
                  <Button variant="adminGhost" size="sm" onClick={discard} disabled={save.isPending}>
                    Discard
                  </Button>
                ) : (
                  <span className="flex items-center gap-1 text-[11px] text-success">
                    <Check className="h-3 w-3" /> Saved
                  </span>
                )}
                <Button variant="admin" size="sm" onClick={submit} loading={save.isPending} disabled={dirtyKeys.length === 0}>
                  Save changes
                </Button>
              </div>
            </footer>
          </AdminPanel>
        </div>
      </div>
    </div>
  );
}

function SettingField({
  field,
  id,
  value,
  onChange,
}: {
  field: FieldDef;
  id: string;
  value: string;
  onChange: (key: string, value: string) => void;
}) {
  if (field.kind === "toggle") {
    return (
      <div className="rounded-md border border-admin-line px-4 py-3">
        <AdminToggleField
          label={field.label}
          description={field.hint}
          checked={isOn(value)}
          onCheckedChange={(checked) => onChange(field.key, checked ? "1" : "0")}
        />
      </div>
    );
  }

  if (field.kind === "image") {
    return (
      <AdminImageField
        value={value}
        onChange={(path) => onChange(field.key, path ?? "")}
        folder="settings"
        label={field.label}
        hint={field.hint}
      />
    );
  }

  return (
    <AdminField label={field.label} htmlFor={id} hint={field.hint}>
      {field.kind === "textarea" ? (
        <AdminTextarea
          id={id}
          rows={3}
          value={value}
          onChange={(event) => onChange(field.key, event.target.value)}
          placeholder={field.placeholder}
        />
      ) : field.kind === "select" ? (
        <AdminSelect id={id} value={value} onChange={(event) => onChange(field.key, event.target.value)}>
          {(field.options ?? []).map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </AdminSelect>
      ) : (
        <AdminInput
          id={id}
          type={field.kind === "number" ? "number" : "text"}
          step={field.kind === "number" ? "any" : undefined}
          value={value}
          onChange={(event) => onChange(field.key, event.target.value)}
          placeholder={field.placeholder}
        />
      )}
    </AdminField>
  );
}

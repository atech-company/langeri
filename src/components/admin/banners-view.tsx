"use client";

import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { ExternalLink, Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { admin, ApiError } from "@/lib/api";
import { useAdminList, useRefreshAdmin } from "@/lib/admin";
import type { Banner } from "@/lib/types";
import { mediaUrl } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { AdminField } from "@/components/ui/form";
import { AdminPageHeader, AdminPanel } from "@/components/ui/table";
import {
  AdminConfirm,
  AdminEmpty,
  AdminError,
  AdminImageField,
  AdminInput,
  AdminModal,
  AdminSelect,
  AdminTableSkeleton,
  AdminTextarea,
  AdminToggleField,
} from "./admin-ui";

const POSITIONS = [
  { value: "hero", label: "Hero" },
  { value: "promo_primary", label: "Promo — primary" },
  { value: "promo_secondary", label: "Promo — secondary" },
  { value: "editorial", label: "Editorial" },
] as const;

interface BannerDraft {
  eyebrow: string;
  title: string;
  subtitle: string;
  cta_label: string;
  cta_url: string;
  image: string;
  mobile_image: string;
  position: Banner["position"];
  theme: Banner["theme"];
  sort_order: string;
  is_active: boolean;
}

const emptyDraft: BannerDraft = {
  eyebrow: "",
  title: "",
  subtitle: "",
  cta_label: "",
  cta_url: "",
  image: "",
  mobile_image: "",
  position: "hero",
  theme: "light",
  sort_order: "0",
  is_active: true,
};

export function BannersView() {
  const bannersQuery = useAdminList<Banner>("banners", "/admin/banners");
  const refresh = useRefreshAdmin();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Banner | null>(null);
  const [draft, setDraft] = useState<BannerDraft>(emptyDraft);
  const [errors, setErrors] = useState<Record<string, string[]>>({});
  const [bannerMessage, setBannerMessage] = useState<string | null>(null);
  const [confirm, setConfirm] = useState<Banner | null>(null);

  const banners = bannersQuery.data?.data ?? [];

  const save = useMutation({
    mutationFn: (payload: Record<string, unknown>) =>
      editing ? admin.put<Banner>(`/admin/banners/${editing.id}`, payload) : admin.post<Banner>("/admin/banners", payload),
    onSuccess: (result) => {
      toast.success(result.message);
      void refresh("banners");
      close();
    },
    onError: (error) => {
      if (error instanceof ApiError) {
        setErrors(error.errors ?? {});
        setBannerMessage(error.message);
      } else {
        setBannerMessage("We could not save this banner.");
      }
    },
  });

  const remove = useMutation({
    mutationFn: (id: number) => admin.delete(`/admin/banners/${id}`),
    onSuccess: (result) => {
      toast.success(result.message);
      setConfirm(null);
      void refresh("banners");
    },
    onError: (error: Error) => toast.error(error.message),
  });

  function close() {
    setDialogOpen(false);
    setEditing(null);
    setDraft(emptyDraft);
    setErrors({});
    setBannerMessage(null);
  }

  function openCreate(position: Banner["position"] = "hero") {
    setEditing(null);
    setDraft({ ...emptyDraft, position });
    setErrors({});
    setBannerMessage(null);
    setDialogOpen(true);
  }

  function openEdit(banner: Banner) {
    setEditing(banner);
    setDraft({
      eyebrow: banner.eyebrow ?? "",
      title: banner.title ?? "",
      subtitle: banner.subtitle ?? "",
      cta_label: banner.cta_label ?? "",
      cta_url: banner.cta_url ?? "",
      image: banner.image ?? "",
      mobile_image: banner.mobile_image ?? "",
      position: banner.position,
      theme: banner.theme,
      sort_order: String(banner.sort_order ?? 0),
      is_active: banner.is_active,
    });
    setErrors({});
    setBannerMessage(null);
    setDialogOpen(true);
  }

  function submit() {
    setBannerMessage(null);
    setErrors({});

    save.mutate({
      eyebrow: draft.eyebrow.trim() || null,
      title: draft.title.trim() || null,
      subtitle: draft.subtitle.trim() || null,
      cta_label: draft.cta_label.trim() || null,
      cta_url: draft.cta_url.trim() || null,
      image: draft.image || null,
      mobile_image: draft.mobile_image || null,
      position: draft.position,
      theme: draft.theme,
      sort_order: Number(draft.sort_order || 0),
      is_active: draft.is_active,
    });
  }

  return (
    <div className="space-y-5">
      <AdminPageHeader
        eyebrow="Content"
        title="Banners"
        description="The first thing she sees. Curate the hero and promo placements of the homepage."
        action={
          <Button variant="admin" size="sm" onClick={() => openCreate()}>
            <Plus className="h-3.5 w-3.5" /> New banner
          </Button>
        }
      />

      {bannersQuery.isError ? (
        <AdminPanel>
          <AdminError message="We could not load banners." onRetry={() => void bannersQuery.refetch()} />
        </AdminPanel>
      ) : bannersQuery.isLoading ? (
        <AdminPanel>
          <AdminTableSkeleton rows={4} cols={3} />
        </AdminPanel>
      ) : banners.length === 0 ? (
        <AdminPanel>
          <AdminEmpty
            title="No banners yet"
            description="The homepage falls back to editorial defaults until a hero is added."
            action={
              <Button variant="admin" size="sm" onClick={() => openCreate()}>
                <Plus className="h-3.5 w-3.5" /> New banner
              </Button>
            }
          />
        </AdminPanel>
      ) : (
        <div className="space-y-6">
          {POSITIONS.map((position) => {
            const group = banners.filter((banner) => banner.position === position.value);
            if (group.length === 0) return null;
            return (
              <section key={position.value}>
                <div className="mb-3 flex items-center justify-between">
                  <h2 className="text-[11px] uppercase tracking-[0.16em] text-admin-muted">{position.label}</h2>
                  <Button variant="adminGhost" size="sm" onClick={() => openCreate(position.value)}>
                    <Plus className="h-3.5 w-3.5" /> Add
                  </Button>
                </div>
                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                  {group.map((banner) => {
                    const url = mediaUrl(banner.image);
                    return (
                      <article key={banner.id} className="overflow-hidden rounded-lg border border-admin-line bg-admin-panel">
                        <div className="relative aspect-[16/9] bg-admin-soft">
                          {url ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={url} alt={banner.title ?? ""} className="h-full w-full object-cover" loading="lazy" />
                          ) : (
                            <span className="flex h-full items-center justify-center text-[11px] uppercase tracking-[0.14em] text-admin-muted">
                              No image
                            </span>
                          )}
                          <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
                            <Badge variant={banner.is_active ? "success" : "neutral"}>
                              {banner.is_active ? "Live" : "Hidden"}
                            </Badge>
                            <Badge variant={banner.theme === "dark" ? "default" : "outline"}>{banner.theme}</Badge>
                          </div>
                        </div>
                        <div className="p-4">
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              {banner.eyebrow ? (
                                <p className="text-[10px] uppercase tracking-[0.16em] text-admin-muted">{banner.eyebrow}</p>
                              ) : null}
                              <h3 className="truncate text-sm font-semibold text-admin-text">
                                {banner.title ?? "Untitled banner"}
                              </h3>
                              {banner.subtitle ? (
                                <p className="mt-1 line-clamp-2 text-xs text-admin-muted">{banner.subtitle}</p>
                              ) : null}
                            </div>
                            <span className="shrink-0 text-[10px] text-admin-muted">#{banner.sort_order}</span>
                          </div>
                          <div className="mt-3 flex items-center justify-between">
                            <span className="text-[11px] text-admin-muted">
                              {banner.cta_label ?? "No call to action"}
                            </span>
                            <div className="flex items-center gap-1">
                              {banner.cta_url ? (
                                <Button asChild variant="adminGhost" size="iconSm" aria-label="Open call to action">
                                  <a href={banner.cta_url} target="_blank" rel="noreferrer">
                                    <ExternalLink className="h-3.5 w-3.5" />
                                  </a>
                                </Button>
                              ) : null}
                              <Button variant="adminGhost" size="iconSm" aria-label="Edit banner" onClick={() => openEdit(banner)}>
                                <Pencil className="h-3.5 w-3.5" />
                              </Button>
                              <Button
                                variant="adminGhost"
                                size="iconSm"
                                className="text-danger hover:bg-danger/10 hover:text-danger"
                                aria-label="Delete banner"
                                onClick={() => setConfirm(banner)}
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </Button>
                            </div>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      )}

      <AdminModal
        open={dialogOpen}
        onOpenChange={(open) => (open ? setDialogOpen(true) : close())}
        title={editing ? "Edit banner" : "New banner"}
        description="Images should be wide and editorial — at least 2000px on the long edge."
        wide
        footer={
          <>
            <Button variant="adminOutline" size="sm" onClick={close} disabled={save.isPending}>
              Cancel
            </Button>
            <Button variant="admin" size="sm" onClick={submit} loading={save.isPending}>
              {editing ? "Save banner" : "Create banner"}
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          {bannerMessage ? (
            <p className="rounded-md border border-danger/30 bg-danger/10 px-3 py-2 text-xs text-danger">{bannerMessage}</p>
          ) : null}
          <div className="grid gap-4 sm:grid-cols-2">
            <AdminField label="Eyebrow" htmlFor="banner-eyebrow" error={errors.eyebrow?.[0]}>
              <AdminInput
                id="banner-eyebrow"
                value={draft.eyebrow}
                onChange={(event) => setDraft({ ...draft, eyebrow: event.target.value })}
                placeholder="New season"
              />
            </AdminField>
            <AdminField label="Position" htmlFor="banner-position" error={errors.position?.[0]}>
              <AdminSelect
                id="banner-position"
                value={draft.position}
                onChange={(event) => setDraft({ ...draft, position: event.target.value as Banner["position"] })}
              >
                {POSITIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </AdminSelect>
            </AdminField>
            <AdminField label="Title" htmlFor="banner-title" error={errors.title?.[0]} className="sm:col-span-2">
              <AdminInput
                id="banner-title"
                value={draft.title}
                onChange={(event) => setDraft({ ...draft, title: event.target.value })}
                placeholder="Softness, after dark."
              />
            </AdminField>
            <AdminField label="Subtitle" htmlFor="banner-subtitle" error={errors.subtitle?.[0]} className="sm:col-span-2">
              <AdminTextarea
                id="banner-subtitle"
                value={draft.subtitle}
                onChange={(event) => setDraft({ ...draft, subtitle: event.target.value })}
                rows={2}
                placeholder="Silk, lace and quiet luxury for the hours that belong to you."
              />
            </AdminField>
            <AdminField label="CTA label" htmlFor="banner-cta-label">
              <AdminInput
                id="banner-cta-label"
                value={draft.cta_label}
                onChange={(event) => setDraft({ ...draft, cta_label: event.target.value })}
                placeholder="Shop the edit"
              />
            </AdminField>
            <AdminField label="CTA URL" htmlFor="banner-cta-url">
              <AdminInput
                id="banner-cta-url"
                value={draft.cta_url}
                onChange={(event) => setDraft({ ...draft, cta_url: event.target.value })}
                placeholder="/collections/midnight-silk"
              />
            </AdminField>
            <AdminImageField
              value={draft.image}
              onChange={(path) => setDraft({ ...draft, image: path ?? "" })}
              folder="banners"
              label="Desktop image"
            />
            <AdminImageField
              value={draft.mobile_image}
              onChange={(path) => setDraft({ ...draft, mobile_image: path ?? "" })}
              folder="banners"
              label="Mobile image"
              hint="Optional. Falls back to the desktop image."
            />
            <AdminField label="Text theme" htmlFor="banner-theme">
              <AdminSelect
                id="banner-theme"
                value={draft.theme}
                onChange={(event) => setDraft({ ...draft, theme: event.target.value as Banner["theme"] })}
              >
                <option value="light">Light text</option>
                <option value="dark">Dark text</option>
              </AdminSelect>
            </AdminField>
            <AdminField label="Sort order" htmlFor="banner-sort">
              <AdminInput
                id="banner-sort"
                type="number"
                min={0}
                value={draft.sort_order}
                onChange={(event) => setDraft({ ...draft, sort_order: event.target.value })}
              />
            </AdminField>
            <div className="sm:col-span-2">
              <AdminToggleField
                label="Live"
                description="Shown on the storefront."
                checked={draft.is_active}
                onCheckedChange={(checked) => setDraft({ ...draft, is_active: checked })}
              />
            </div>
          </div>
        </div>
      </AdminModal>

      <AdminConfirm
        open={Boolean(confirm)}
        onOpenChange={(open) => (!open ? setConfirm(null) : null)}
        title="Delete banner?"
        description={`“${confirm?.title ?? "This banner"}” will be removed from the homepage.`}
        confirmLabel="Delete banner"
        loading={remove.isPending}
        onConfirm={() => (confirm ? remove.mutate(confirm.id) : null)}
      />
    </div>
  );
}

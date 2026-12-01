"use client";

import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Pencil, Plus, Sparkles, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { admin, ApiError } from "@/lib/api";
import { useAdminList, useRefreshAdmin } from "@/lib/admin";
import type { Collection } from "@/lib/types";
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
  AdminTableSkeleton,
  AdminTextarea,
  AdminToggleField,
} from "./admin-ui";

interface CollectionDraft {
  name: string;
  slug: string;
  description: string;
  image: string;
  is_featured: boolean;
  is_active: boolean;
  sort_order: string;
  seo_title: string;
  seo_description: string;
}

const emptyDraft: CollectionDraft = {
  name: "",
  slug: "",
  description: "",
  image: "",
  is_featured: false,
  is_active: true,
  sort_order: "0",
  seo_title: "",
  seo_description: "",
};

export function CollectionsView() {
  const collectionsQuery = useAdminList<Collection>("admin-collections", "/admin/collections");
  const refresh = useRefreshAdmin();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Collection | null>(null);
  const [draft, setDraft] = useState<CollectionDraft>(emptyDraft);
  const [errors, setErrors] = useState<Record<string, string[]>>({});
  const [banner, setBanner] = useState<string | null>(null);
  const [confirm, setConfirm] = useState<Collection | null>(null);

  const collections = collectionsQuery.data?.data ?? [];

  const save = useMutation({
    mutationFn: (payload: Record<string, unknown>) =>
      editing
        ? admin.put<Collection>(`/admin/collections/${editing.id}`, payload)
        : admin.post<Collection>("/admin/collections", payload),
    onSuccess: (result) => {
      toast.success(result.message);
      void refresh("admin-collections");
      close();
    },
    onError: (error) => {
      if (error instanceof ApiError) {
        setErrors(error.errors ?? {});
        setBanner(error.message);
      } else {
        setBanner("We could not save this collection.");
      }
    },
  });

  const remove = useMutation({
    mutationFn: (id: number) => admin.delete(`/admin/collections/${id}`),
    onSuccess: (result) => {
      toast.success(result.message);
      setConfirm(null);
      void refresh("admin-collections");
    },
    onError: (error: Error) => toast.error(error.message),
  });

  function close() {
    setDialogOpen(false);
    setEditing(null);
    setDraft(emptyDraft);
    setErrors({});
    setBanner(null);
  }

  function openCreate() {
    setEditing(null);
    setDraft(emptyDraft);
    setErrors({});
    setBanner(null);
    setDialogOpen(true);
  }

  function openEdit(collection: Collection) {
    setEditing(collection);
    setDraft({
      name: collection.name,
      slug: collection.slug,
      description: collection.description ?? "",
      image: collection.image ?? "",
      is_featured: Boolean(collection.is_featured),
      is_active: Boolean(collection.is_active),
      sort_order: String(collection.sort_order ?? 0),
      seo_title: collection.seo_title ?? "",
      seo_description: collection.seo_description ?? "",
    });
    setErrors({});
    setBanner(null);
    setDialogOpen(true);
  }

  function submit() {
    setBanner(null);
    setErrors({});
    if (!draft.name.trim()) {
      setBanner("A collection name is required.");
      return;
    }

    save.mutate({
      name: draft.name.trim(),
      slug: draft.slug.trim() || null,
      description: draft.description.trim() || null,
      image: draft.image || null,
      is_featured: draft.is_featured,
      is_active: draft.is_active,
      sort_order: Number(draft.sort_order || 0),
      seo_title: draft.seo_title.trim() || null,
      seo_description: draft.seo_description.trim() || null,
    });
  }

  return (
    <div className="space-y-5">
      <AdminPageHeader
        eyebrow="Catalogue"
        title="Collections"
        description="Seasonal edits and curated stories — the mood boards of the house."
        action={
          <Button variant="admin" size="sm" onClick={openCreate}>
            <Plus className="h-3.5 w-3.5" /> New collection
          </Button>
        }
      />

      {collectionsQuery.isError ? (
        <AdminPanel>
          <AdminError message="We could not load collections." onRetry={() => void collectionsQuery.refetch()} />
        </AdminPanel>
      ) : collectionsQuery.isLoading ? (
        <AdminPanel>
          <AdminTableSkeleton rows={5} cols={4} />
        </AdminPanel>
      ) : collections.length === 0 ? (
        <AdminPanel>
          <AdminEmpty
            title="No collections yet"
            description="Create the first edit — think Midnight Silk or Summer Ease."
            action={
              <Button variant="admin" size="sm" onClick={openCreate}>
                <Plus className="h-3.5 w-3.5" /> New collection
              </Button>
            }
          />
        </AdminPanel>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {collections.map((collection) => {
            const url = mediaUrl(collection.image);
            return (
              <article
                key={collection.id}
                className="overflow-hidden rounded-lg border border-admin-line bg-admin-panel"
              >
                <div className="relative aspect-[16/9] bg-admin-soft">
                  {url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={url} alt={collection.name} className="h-full w-full object-cover" loading="lazy" />
                  ) : (
                    <span className="flex h-full items-center justify-center text-admin-muted">
                      <Sparkles className="h-6 w-6" />
                    </span>
                  )}
                  <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
                    {collection.is_featured ? <Badge variant="gold">Featured</Badge> : null}
                    <Badge variant={collection.is_active ? "success" : "neutral"}>
                      {collection.is_active ? "Active" : "Hidden"}
                    </Badge>
                  </div>
                </div>
                <div className="p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h2 className="truncate text-sm font-semibold text-admin-text">{collection.name}</h2>
                      <p className="text-[11px] text-admin-muted">
                        /{collection.slug} · {collection.products_count ?? 0} products
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-1">
                      <Button
                        variant="adminGhost"
                        size="iconSm"
                        aria-label="Edit collection"
                        onClick={() => openEdit(collection)}
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </Button>
                      <Button
                        variant="adminGhost"
                        size="iconSm"
                        className="text-danger hover:bg-danger/10 hover:text-danger"
                        aria-label="Delete collection"
                        onClick={() => setConfirm(collection)}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </div>
                  {collection.description ? (
                    <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-admin-muted">
                      {collection.description}
                    </p>
                  ) : null}
                </div>
              </article>
            );
          })}
        </div>
      )}

      <AdminModal
        open={dialogOpen}
        onOpenChange={(open) => (open ? setDialogOpen(true) : close())}
        title={editing ? "Edit collection" : "New collection"}
        description="Collections group pieces into an editorial story."
        wide
        footer={
          <>
            <Button variant="adminOutline" size="sm" onClick={close} disabled={save.isPending}>
              Cancel
            </Button>
            <Button variant="admin" size="sm" onClick={submit} loading={save.isPending}>
              {editing ? "Save collection" : "Create collection"}
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          {banner ? (
            <p className="rounded-md border border-danger/30 bg-danger/10 px-3 py-2 text-xs text-danger">{banner}</p>
          ) : null}
          <div className="grid gap-4 sm:grid-cols-2">
            <AdminField label="Name" htmlFor="collection-name" error={errors.name?.[0]}>
              <AdminInput
                id="collection-name"
                value={draft.name}
                onChange={(event) => setDraft({ ...draft, name: event.target.value })}
                placeholder="Midnight Silk"
              />
            </AdminField>
            <AdminField label="Slug" htmlFor="collection-slug" error={errors.slug?.[0]} hint="Auto-generated when empty.">
              <AdminInput
                id="collection-slug"
                value={draft.slug}
                onChange={(event) => setDraft({ ...draft, slug: event.target.value })}
                placeholder="midnight-silk"
              />
            </AdminField>
            <AdminField
              label="Description"
              htmlFor="collection-description"
              error={errors.description?.[0]}
              className="sm:col-span-2"
            >
              <AdminTextarea
                id="collection-description"
                value={draft.description}
                onChange={(event) => setDraft({ ...draft, description: event.target.value })}
                rows={3}
                placeholder="Pieces that move like water, made for the quiet hours."
              />
            </AdminField>
            <AdminImageField
              value={draft.image}
              onChange={(path) => setDraft({ ...draft, image: path ?? "" })}
              folder="collections"
              label="Collection image"
              className="sm:col-span-2"
            />
            <AdminField label="Sort order" htmlFor="collection-order">
              <AdminInput
                id="collection-order"
                type="number"
                min={0}
                value={draft.sort_order}
                onChange={(event) => setDraft({ ...draft, sort_order: event.target.value })}
              />
            </AdminField>
            <div className="flex flex-col justify-end gap-3">
              <AdminToggleField
                label="Featured"
                checked={draft.is_featured}
                onCheckedChange={(checked) => setDraft({ ...draft, is_featured: checked })}
              />
              <AdminToggleField
                label="Active"
                checked={draft.is_active}
                onCheckedChange={(checked) => setDraft({ ...draft, is_active: checked })}
              />
            </div>
            <AdminField label="SEO title" htmlFor="collection-seo-title" className="sm:col-span-2">
              <AdminInput
                id="collection-seo-title"
                value={draft.seo_title}
                onChange={(event) => setDraft({ ...draft, seo_title: event.target.value })}
              />
            </AdminField>
            <AdminField label="SEO description" htmlFor="collection-seo-description" className="sm:col-span-2">
              <AdminTextarea
                id="collection-seo-description"
                value={draft.seo_description}
                onChange={(event) => setDraft({ ...draft, seo_description: event.target.value })}
                rows={2}
              />
            </AdminField>
          </div>
        </div>
      </AdminModal>

      <AdminConfirm
        open={Boolean(confirm)}
        onOpenChange={(open) => (!open ? setConfirm(null) : null)}
        title="Delete collection?"
        description={`“${confirm?.name ?? "This collection"}” will be removed. Products stay in the catalogue.`}
        confirmLabel="Delete collection"
        loading={remove.isPending}
        onConfirm={() => (confirm ? remove.mutate(confirm.id) : null)}
      />
    </div>
  );
}

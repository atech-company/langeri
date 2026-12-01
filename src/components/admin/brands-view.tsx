"use client";

import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { admin, ApiError } from "@/lib/api";
import { useAdminList, useRefreshAdmin } from "@/lib/admin";
import type { Brand } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { AdminField } from "@/components/ui/form";
import { AdminPageHeader, AdminPanel, Table, TableWrap, TBody, TD, TH, THead, TR } from "@/components/ui/table";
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
  AdminThumb,
} from "./admin-ui";

interface BrandDraft {
  name: string;
  slug: string;
  logo: string;
  description: string;
  is_active: boolean;
}

const emptyDraft: BrandDraft = { name: "", slug: "", logo: "", description: "", is_active: true };

export function BrandsView() {
  const brandsQuery = useAdminList<Brand>("admin-brands", "/admin/brands");
  const refresh = useRefreshAdmin();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Brand | null>(null);
  const [draft, setDraft] = useState<BrandDraft>(emptyDraft);
  const [errors, setErrors] = useState<Record<string, string[]>>({});
  const [banner, setBanner] = useState<string | null>(null);
  const [confirm, setConfirm] = useState<Brand | null>(null);

  const brands = brandsQuery.data?.data ?? [];

  const save = useMutation({
    mutationFn: (payload: Record<string, unknown>) =>
      editing ? admin.put<Brand>(`/admin/brands/${editing.id}`, payload) : admin.post<Brand>("/admin/brands", payload),
    onSuccess: (result) => {
      toast.success(result.message);
      void refresh("admin-brands");
      close();
    },
    onError: (error) => {
      if (error instanceof ApiError) {
        setErrors(error.errors ?? {});
        setBanner(error.message);
      } else {
        setBanner("We could not save this brand.");
      }
    },
  });

  const remove = useMutation({
    mutationFn: (id: number) => admin.delete(`/admin/brands/${id}`),
    onSuccess: (result) => {
      toast.success(result.message);
      setConfirm(null);
      void refresh("admin-brands");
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

  function openEdit(brand: Brand) {
    setEditing(brand);
    setDraft({
      name: brand.name,
      slug: brand.slug,
      logo: brand.logo ?? "",
      description: brand.description ?? "",
      is_active: brand.is_active ?? true,
    });
    setErrors({});
    setBanner(null);
    setDialogOpen(true);
  }

  function submit() {
    setBanner(null);
    setErrors({});
    if (!draft.name.trim()) {
      setBanner("A brand name is required.");
      return;
    }

    save.mutate({
      name: draft.name.trim(),
      slug: draft.slug.trim() || null,
      logo: draft.logo || null,
      description: draft.description.trim() || null,
      is_active: draft.is_active,
    });
  }

  return (
    <div className="space-y-5">
      <AdminPageHeader
        eyebrow="Catalogue"
        title="Brands"
        description="Houses and labels stocked by MUSE."
        action={
          <Button variant="admin" size="sm" onClick={openCreate}>
            <Plus className="h-3.5 w-3.5" /> New brand
          </Button>
        }
      />

      <AdminPanel className="p-0">
        {brandsQuery.isError ? (
          <AdminError message="We could not load brands." onRetry={() => void brandsQuery.refetch()} />
        ) : brandsQuery.isLoading ? (
          <AdminTableSkeleton rows={5} cols={4} />
        ) : brands.length === 0 ? (
          <AdminEmpty
            title="No brands yet"
            description="Add the labels you carry so products can be grouped by house."
            action={
              <Button variant="admin" size="sm" onClick={openCreate}>
                <Plus className="h-3.5 w-3.5" /> New brand
              </Button>
            }
          />
        ) : (
          <TableWrap className="rounded-none border-0">
            <Table>
              <THead>
                <TR className="hover:bg-transparent">
                  <TH>Brand</TH>
                  <TH>Slug</TH>
                  <TH>Products</TH>
                  <TH>Status</TH>
                  <TH className="text-right">Actions</TH>
                </TR>
              </THead>
              <TBody>
                {brands.map((brand) => (
                  <TR key={brand.id}>
                    <TD>
                      <div className="flex items-center gap-3">
                        <AdminThumb src={brand.logo} alt={brand.name} className="w-11 bg-white" />
                        <div className="min-w-0">
                          <span className="block text-sm font-medium text-admin-text">{brand.name}</span>
                          {brand.description ? (
                            <span className="block max-w-xs truncate text-[11px] text-admin-muted">
                              {brand.description}
                            </span>
                          ) : null}
                        </div>
                      </div>
                    </TD>
                    <TD className="text-xs text-admin-muted">/{brand.slug}</TD>
                    <TD className="text-xs text-admin-muted">{brand.products_count ?? 0}</TD>
                    <TD>
                      <Badge variant={brand.is_active ? "success" : "neutral"}>
                        {brand.is_active ? "Active" : "Hidden"}
                      </Badge>
                    </TD>
                    <TD>
                      <div className="flex items-center justify-end gap-1">
                        <Button variant="adminGhost" size="iconSm" aria-label="Edit brand" onClick={() => openEdit(brand)}>
                          <Pencil className="h-3.5 w-3.5" />
                        </Button>
                        <Button
                          variant="adminGhost"
                          size="iconSm"
                          className="text-danger hover:bg-danger/10 hover:text-danger"
                          aria-label="Delete brand"
                          onClick={() => setConfirm(brand)}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </TD>
                  </TR>
                ))}
              </TBody>
            </Table>
          </TableWrap>
        )}
      </AdminPanel>

      <AdminModal
        open={dialogOpen}
        onOpenChange={(open) => (open ? setDialogOpen(true) : close())}
        title={editing ? "Edit brand" : "New brand"}
        description="Brands appear as a filter on the catalogue."
        footer={
          <>
            <Button variant="adminOutline" size="sm" onClick={close} disabled={save.isPending}>
              Cancel
            </Button>
            <Button variant="admin" size="sm" onClick={submit} loading={save.isPending}>
              {editing ? "Save brand" : "Create brand"}
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          {banner ? (
            <p className="rounded-md border border-danger/30 bg-danger/10 px-3 py-2 text-xs text-danger">{banner}</p>
          ) : null}
          <AdminField label="Name" htmlFor="brand-name" error={errors.name?.[0]}>
            <AdminInput
              id="brand-name"
              value={draft.name}
              onChange={(event) => setDraft({ ...draft, name: event.target.value })}
              placeholder="Maison Muse"
            />
          </AdminField>
          <AdminField label="Slug" htmlFor="brand-slug" error={errors.slug?.[0]} hint="Auto-generated when empty.">
            <AdminInput
              id="brand-slug"
              value={draft.slug}
              onChange={(event) => setDraft({ ...draft, slug: event.target.value })}
              placeholder="maison-muse"
            />
          </AdminField>
          <AdminImageField
            value={draft.logo}
            onChange={(path) => setDraft({ ...draft, logo: path ?? "" })}
            folder="brands"
            label="Logo"
            hint="A transparent PNG or SVG-exported image works best."
          />
          <AdminField label="Description" htmlFor="brand-description">
            <AdminTextarea
              id="brand-description"
              value={draft.description}
              onChange={(event) => setDraft({ ...draft, description: event.target.value })}
              rows={3}
            />
          </AdminField>
          <AdminToggleField
            label="Active"
            description="Visible as a filter in the catalogue."
            checked={draft.is_active}
            onCheckedChange={(checked) => setDraft({ ...draft, is_active: checked })}
          />
        </div>
      </AdminModal>

      <AdminConfirm
        open={Boolean(confirm)}
        onOpenChange={(open) => (!open ? setConfirm(null) : null)}
        title="Delete brand?"
        description={`“${confirm?.name ?? "This brand"}” will be removed. Products keep their details.`}
        confirmLabel="Delete brand"
        loading={remove.isPending}
        onConfirm={() => (confirm ? remove.mutate(confirm.id) : null)}
      />
    </div>
  );
}

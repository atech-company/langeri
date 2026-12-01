"use client";

import { useMemo, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { admin, ApiError } from "@/lib/api";
import { useAdminList, useRefreshAdmin } from "@/lib/admin";
import type { Category } from "@/lib/types";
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
  AdminSelect,
  AdminTableSkeleton,
  AdminTextarea,
  AdminToggleField,
} from "./admin-ui";

interface CategoryDraft {
  name: string;
  slug: string;
  parent_id: string;
  description: string;
  image: string;
  sort_order: string;
  is_active: boolean;
  seo_title: string;
  seo_description: string;
}

const emptyDraft: CategoryDraft = {
  name: "",
  slug: "",
  parent_id: "",
  description: "",
  image: "",
  sort_order: "0",
  is_active: true,
  seo_title: "",
  seo_description: "",
};

export function CategoriesView() {
  const categoriesQuery = useAdminList<Category>("categories", "/admin/categories");
  const refresh = useRefreshAdmin();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Category | null>(null);
  const [draft, setDraft] = useState<CategoryDraft>(emptyDraft);
  const [errors, setErrors] = useState<Record<string, string[]>>({});
  const [banner, setBanner] = useState<string | null>(null);
  const [confirm, setConfirm] = useState<Category | null>(null);

  const categories = useMemo(() => categoriesQuery.data?.data ?? [], [categoriesQuery.data]);

  const rows = useMemo(() => {
    const byParent = new Map<number | null, Category[]>();
    categories.forEach((category) => {
      const key = category.parent_id ?? null;
      byParent.set(key, [...(byParent.get(key) ?? []), category]);
    });

    const result: { category: Category; depth: number }[] = [];
    const seen = new Set<number>();
    const walk = (parent: number | null, depth: number) => {
      (byParent.get(parent) ?? []).forEach((category) => {
        if (seen.has(category.id)) return;
        seen.add(category.id);
        result.push({ category, depth });
        walk(category.id, depth + 1);
      });
    };
    walk(null, 0);

    categories.forEach((category) => {
      if (!seen.has(category.id)) result.push({ category, depth: 0 });
    });

    return result;
  }, [categories]);

  const save = useMutation({
    mutationFn: (payload: Record<string, unknown>) =>
      editing ? admin.put<Category>(`/admin/categories/${editing.id}`, payload) : admin.post<Category>("/admin/categories", payload),
    onSuccess: (result) => {
      toast.success(result.message);
      void refresh("categories");
      close();
    },
    onError: (error) => {
      if (error instanceof ApiError) {
        setErrors(error.errors ?? {});
        setBanner(error.message);
      } else {
        setBanner("We could not save this category.");
      }
    },
  });

  const remove = useMutation({
    mutationFn: (id: number) => admin.delete(`/admin/categories/${id}`),
    onSuccess: (result) => {
      toast.success(result.message);
      setConfirm(null);
      void refresh("categories");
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

  function openEdit(category: Category) {
    setEditing(category);
    setDraft({
      name: category.name,
      slug: category.slug,
      parent_id: category.parent_id ? String(category.parent_id) : "",
      description: category.description ?? "",
      image: category.image ?? "",
      sort_order: String(category.sort_order ?? 0),
      is_active: category.is_active ?? true,
      seo_title: category.seo_title ?? "",
      seo_description: category.seo_description ?? "",
    });
    setErrors({});
    setBanner(null);
    setDialogOpen(true);
  }

  function submit() {
    setBanner(null);
    setErrors({});
    if (!draft.name.trim()) {
      setBanner("A category name is required.");
      return;
    }

    save.mutate({
      name: draft.name.trim(),
      slug: draft.slug.trim() || null,
      parent_id: draft.parent_id ? Number(draft.parent_id) : null,
      description: draft.description.trim() || null,
      image: draft.image || null,
      sort_order: Number(draft.sort_order || 0),
      is_active: draft.is_active,
      seo_title: draft.seo_title.trim() || null,
      seo_description: draft.seo_description.trim() || null,
    });
  }

  const parentOptions = categories.filter((category) => category.id !== editing?.id);

  return (
    <div className="space-y-5">
      <AdminPageHeader
        eyebrow="Catalogue"
        title="Categories"
        description="Shape the navigation. Categories can nest to keep the edit browsable."
        action={
          <Button variant="admin" size="sm" onClick={openCreate}>
            <Plus className="h-3.5 w-3.5" /> New category
          </Button>
        }
      />

      <AdminPanel className="p-0">
        {categoriesQuery.isError ? (
          <AdminError message="We could not load categories." onRetry={() => void categoriesQuery.refetch()} />
        ) : categoriesQuery.isLoading ? (
          <AdminTableSkeleton rows={6} cols={5} />
        ) : rows.length === 0 ? (
          <AdminEmpty
            title="No categories yet"
            description="Start with the essentials — lingerie, sleepwear, ready-to-wear."
            action={
              <Button variant="admin" size="sm" onClick={openCreate}>
                <Plus className="h-3.5 w-3.5" /> New category
              </Button>
            }
          />
        ) : (
          <TableWrap className="rounded-none border-0">
            <Table>
              <THead>
                <TR className="hover:bg-transparent">
                  <TH>Category</TH>
                  <TH>Slug</TH>
                  <TH>Products</TH>
                  <TH>Order</TH>
                  <TH>Status</TH>
                  <TH className="text-right">Actions</TH>
                </TR>
              </THead>
              <TBody>
                {rows.map(({ category, depth }) => (
                  <TR key={category.id}>
                    <TD>
                      <span className="flex items-center text-sm font-medium text-admin-text" style={{ paddingLeft: depth * 18 }}>
                        {depth > 0 ? <span className="mr-2 text-admin-muted">└</span> : null}
                        {category.name}
                      </span>
                    </TD>
                    <TD className="text-xs text-admin-muted">/{category.slug}</TD>
                    <TD className="text-xs text-admin-muted">{category.products_count ?? 0}</TD>
                    <TD className="text-xs text-admin-muted">{category.sort_order ?? 0}</TD>
                    <TD>
                      <Badge variant={category.is_active ? "success" : "neutral"}>
                        {category.is_active ? "Active" : "Hidden"}
                      </Badge>
                    </TD>
                    <TD>
                      <div className="flex items-center justify-end gap-1">
                        <Button variant="adminGhost" size="iconSm" aria-label="Edit category" onClick={() => openEdit(category)}>
                          <Pencil className="h-3.5 w-3.5" />
                        </Button>
                        <Button
                          variant="adminGhost"
                          size="iconSm"
                          className="text-danger hover:bg-danger/10 hover:text-danger"
                          aria-label="Delete category"
                          onClick={() => setConfirm(category)}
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
        title={editing ? "Edit category" : "New category"}
        description="Nested categories appear as a dropdown in the storefront nav."
        wide
        footer={
          <>
            <Button variant="adminOutline" size="sm" onClick={close} disabled={save.isPending}>
              Cancel
            </Button>
            <Button variant="admin" size="sm" onClick={submit} loading={save.isPending}>
              {editing ? "Save category" : "Create category"}
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          {banner ? (
            <p className="rounded-md border border-danger/30 bg-danger/10 px-3 py-2 text-xs text-danger">{banner}</p>
          ) : null}
          <div className="grid gap-4 sm:grid-cols-2">
            <AdminField label="Name" htmlFor="category-name" error={errors.name?.[0]}>
              <AdminInput
                id="category-name"
                value={draft.name}
                onChange={(event) => setDraft({ ...draft, name: event.target.value })}
                placeholder="Lingerie"
              />
            </AdminField>
            <AdminField label="Slug" htmlFor="category-slug" error={errors.slug?.[0]} hint="Auto-generated when empty.">
              <AdminInput
                id="category-slug"
                value={draft.slug}
                onChange={(event) => setDraft({ ...draft, slug: event.target.value })}
                placeholder="lingerie"
              />
            </AdminField>
            <AdminField label="Parent" htmlFor="category-parent" error={errors.parent_id?.[0]}>
              <AdminSelect
                id="category-parent"
                value={draft.parent_id}
                onChange={(event) => setDraft({ ...draft, parent_id: event.target.value })}
              >
                <option value="">Top level</option>
                {parentOptions.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </AdminSelect>
            </AdminField>
            <AdminField label="Sort order" htmlFor="category-order" error={errors.sort_order?.[0]}>
              <AdminInput
                id="category-order"
                type="number"
                min={0}
                value={draft.sort_order}
                onChange={(event) => setDraft({ ...draft, sort_order: event.target.value })}
              />
            </AdminField>
            <AdminField label="Description" htmlFor="category-description" error={errors.description?.[0]} className="sm:col-span-2">
              <AdminTextarea
                id="category-description"
                value={draft.description}
                onChange={(event) => setDraft({ ...draft, description: event.target.value })}
                rows={3}
                placeholder="Soft layers, considered shapes."
              />
            </AdminField>
            <AdminImageField
              value={draft.image}
              onChange={(path) => setDraft({ ...draft, image: path ?? "" })}
              folder="categories"
              label="Category image"
              className="sm:col-span-2"
            />
            <AdminField label="SEO title" htmlFor="category-seo-title" className="sm:col-span-2">
              <AdminInput
                id="category-seo-title"
                value={draft.seo_title}
                onChange={(event) => setDraft({ ...draft, seo_title: event.target.value })}
              />
            </AdminField>
            <AdminField label="SEO description" htmlFor="category-seo-description" className="sm:col-span-2">
              <AdminTextarea
                id="category-seo-description"
                value={draft.seo_description}
                onChange={(event) => setDraft({ ...draft, seo_description: event.target.value })}
                rows={2}
              />
            </AdminField>
            <div className="sm:col-span-2">
              <AdminToggleField
                label="Active"
                description="Visible in the storefront navigation."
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
        title="Delete category?"
        description={`“${confirm?.name ?? "This category"}” will be removed. Subcategories must be moved first.`}
        confirmLabel="Delete category"
        loading={remove.isPending}
        onConfirm={() => (confirm ? remove.mutate(confirm.id) : null)}
      />
    </div>
  );
}

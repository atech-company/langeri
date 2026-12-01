"use client";

import { useMemo, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { ExternalLink, FileText, Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { admin, ApiError } from "@/lib/api";
import { useAdminList, useRefreshAdmin } from "@/lib/admin";
import type { Page } from "@/lib/types";
import { slugify } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { AdminField } from "@/components/ui/form";
import { AdminPageHeader, AdminPanel, Table, TableWrap, TBody, TD, TH, THead, TR } from "@/components/ui/table";
import {
  AdminConfirm,
  AdminEmpty,
  AdminError,
  AdminInput,
  AdminModal,
  AdminSearch,
  AdminTableSkeleton,
  AdminTextarea,
  AdminToggleField,
  AdminToolbar,
} from "./admin-ui";

interface PageDraft {
  title: string;
  slug: string;
  content: string;
  seo_title: string;
  seo_description: string;
  is_published: boolean;
}

const emptyDraft: PageDraft = {
  title: "",
  slug: "",
  content: "",
  seo_title: "",
  seo_description: "",
  is_published: true,
};

const STARTER_CONTENT = `<h2>A little about us</h2>
<p>Write your story here. Headings, paragraphs, lists and links are all supported.</p>`;

export function PagesView() {
  const pagesQuery = useAdminList<Page>("pages", "/admin/pages");
  const refresh = useRefreshAdmin();

  const [search, setSearch] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Page | null>(null);
  const [draft, setDraft] = useState<PageDraft>(emptyDraft);
  const [slugEdited, setSlugEdited] = useState(false);
  const [errors, setErrors] = useState<Record<string, string[]>>({});
  const [banner, setBanner] = useState<string | null>(null);
  const [confirm, setConfirm] = useState<Page | null>(null);

  const pages = useMemo(() => {
    const all = pagesQuery.data?.data ?? [];
    const needle = search.trim().toLowerCase();
    if (!needle) return all;
    return all.filter(
      (page) =>
        page.title.toLowerCase().includes(needle) ||
        page.slug.toLowerCase().includes(needle) ||
        (page.seo_title ?? "").toLowerCase().includes(needle),
    );
  }, [pagesQuery.data, search]);

  const save = useMutation({
    mutationFn: (payload: Record<string, unknown>) =>
      editing ? admin.put<Page>(`/admin/pages/${editing.id}`, payload) : admin.post<Page>("/admin/pages", payload),
    onSuccess: (result) => {
      toast.success(result.message);
      void refresh("pages");
      close();
    },
    onError: (error) => {
      if (error instanceof ApiError) {
        setErrors(error.errors ?? {});
        setBanner(error.message);
      } else {
        setBanner("We could not save this page.");
      }
    },
  });

  const remove = useMutation({
    mutationFn: (id: number) => admin.delete(`/admin/pages/${id}`),
    onSuccess: (result) => {
      toast.success(result.message);
      setConfirm(null);
      void refresh("pages");
    },
    onError: (error: Error) => toast.error(error.message),
  });

  function close() {
    setDialogOpen(false);
    setEditing(null);
    setDraft(emptyDraft);
    setSlugEdited(false);
    setErrors({});
    setBanner(null);
  }

  function openCreate() {
    setEditing(null);
    setDraft({ ...emptyDraft, content: STARTER_CONTENT });
    setSlugEdited(false);
    setErrors({});
    setBanner(null);
    setDialogOpen(true);
  }

  function openEdit(page: Page) {
    setEditing(page);
    setDraft({
      title: page.title,
      slug: page.slug,
      content: page.content ?? "",
      seo_title: page.seo_title ?? "",
      seo_description: page.seo_description ?? "",
      is_published: page.is_published ?? true,
    });
    setSlugEdited(true);
    setErrors({});
    setBanner(null);
    setDialogOpen(true);
  }

  function changeTitle(value: string) {
    setDraft((current) => ({
      ...current,
      title: value,
      slug: slugEdited ? current.slug : slugify(value),
    }));
  }

  function submit() {
    setBanner(null);
    setErrors({});

    save.mutate({
      title: draft.title.trim(),
      slug: draft.slug.trim() || null,
      content: draft.content.trim() || null,
      seo_title: draft.seo_title.trim() || null,
      seo_description: draft.seo_description.trim() || null,
      is_published: draft.is_published,
    });
  }

  return (
    <div className="space-y-5">
      <AdminPageHeader
        eyebrow="Content"
        title="Pages"
        description="The quiet corners of the site — about, care guide, shipping, returns and policies."
        action={
          <Button variant="admin" size="sm" onClick={openCreate}>
            <Plus className="h-3.5 w-3.5" /> New page
          </Button>
        }
      />

      <AdminPanel className="p-0">
        <div className="border-b border-admin-line p-4">
          <AdminToolbar>
            <AdminSearch
              value={search}
              onChange={setSearch}
              placeholder="Search pages…"
              className="w-full sm:max-w-xs"
            />
            <p className="text-xs text-admin-muted sm:ml-auto">
              {pages.length} {pages.length === 1 ? "page" : "pages"}
            </p>
          </AdminToolbar>
        </div>

        {pagesQuery.isError ? (
          <AdminError message="We could not load pages." onRetry={() => void pagesQuery.refetch()} />
        ) : pagesQuery.isLoading ? (
          <AdminTableSkeleton rows={5} cols={4} />
        ) : pages.length === 0 ? (
          <AdminEmpty
            title={search ? "No pages match that search" : "No pages yet"}
            description={
              search
                ? "Try a different title or slug."
                : "Create your first page — shipping, returns and care guides are a good start."
            }
            action={
              search ? null : (
                <Button variant="admin" size="sm" onClick={openCreate}>
                  <Plus className="h-3.5 w-3.5" /> New page
                </Button>
              )
            }
          />
        ) : (
          <TableWrap className="rounded-none border-0">
            <Table>
              <THead>
                <TR className="hover:bg-transparent">
                  <TH>Page</TH>
                  <TH>Slug</TH>
                  <TH>SEO title</TH>
                  <TH>Status</TH>
                  <TH className="text-right">Actions</TH>
                </TR>
              </THead>
              <TBody>
                {pages.map((page) => (
                  <TR key={page.id}>
                    <TD>
                      <div className="flex items-center gap-2.5">
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-admin-soft text-admin-muted">
                          <FileText className="h-3.5 w-3.5" />
                        </span>
                        <span className="block truncate text-sm text-admin-text">{page.title}</span>
                      </div>
                    </TD>
                    <TD>
                      <span className="font-mono text-[11px] text-admin-muted">/{page.slug}</span>
                    </TD>
                    <TD className="max-w-64">
                      <span className="block truncate text-xs text-admin-muted">{page.seo_title || "—"}</span>
                    </TD>
                    <TD>
                      <Badge variant={page.is_published ? "success" : "neutral"}>
                        {page.is_published ? "Published" : "Draft"}
                      </Badge>
                    </TD>
                    <TD>
                      <div className="flex items-center justify-end gap-1">
                        <Button asChild variant="adminGhost" size="iconSm" aria-label="View page">
                          <a href={`/pages/${page.slug}`} target="_blank" rel="noreferrer">
                            <ExternalLink className="h-3.5 w-3.5" />
                          </a>
                        </Button>
                        <Button variant="adminGhost" size="iconSm" aria-label="Edit page" onClick={() => openEdit(page)}>
                          <Pencil className="h-3.5 w-3.5" />
                        </Button>
                        <Button
                          variant="adminGhost"
                          size="iconSm"
                          className="text-danger hover:bg-danger/10 hover:text-danger"
                          aria-label="Delete page"
                          onClick={() => setConfirm(page)}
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
        title={editing ? "Edit page" : "New page"}
        description="Content accepts simple HTML — headings, paragraphs, lists, links and emphasis."
        wide
        footer={
          <>
            <Button variant="adminOutline" size="sm" onClick={close} disabled={save.isPending}>
              Cancel
            </Button>
            <Button variant="admin" size="sm" onClick={submit} loading={save.isPending}>
              {editing ? "Save page" : "Create page"}
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          {banner ? (
            <p className="rounded-md border border-danger/30 bg-danger/10 px-3 py-2 text-xs text-danger">{banner}</p>
          ) : null}

          <div className="grid gap-4 sm:grid-cols-2">
            <AdminField label="Title" htmlFor="page-title" error={errors.title?.[0]}>
              <AdminInput
                id="page-title"
                value={draft.title}
                onChange={(event) => changeTitle(event.target.value)}
                placeholder="Shipping & delivery"
              />
            </AdminField>
            <AdminField
              label="Slug"
              htmlFor="page-slug"
              error={errors.slug?.[0]}
              hint="Leave blank to generate from the title."
            >
              <AdminInput
                id="page-slug"
                value={draft.slug}
                onChange={(event) => {
                  setSlugEdited(true);
                  setDraft({ ...draft, slug: event.target.value });
                }}
                placeholder="shipping-delivery"
              />
            </AdminField>
          </div>

          <AdminField label="Content" htmlFor="page-content" error={errors.content?.[0]}>
            <AdminTextarea
              id="page-content"
              value={draft.content}
              onChange={(event) => setDraft({ ...draft, content: event.target.value })}
              rows={14}
              className="font-mono text-xs leading-relaxed"
              placeholder="<h2>Delivery across Lebanon</h2>"
            />
          </AdminField>

          <div className="rounded-md border border-admin-line bg-admin-soft/60 p-4">
            <p className="mb-3 text-[11px] uppercase tracking-[0.14em] text-admin-muted">Search listing</p>
            <div className="space-y-4">
              <AdminField label="SEO title" htmlFor="page-seo-title" error={errors.seo_title?.[0]}>
                <AdminInput
                  id="page-seo-title"
                  value={draft.seo_title}
                  onChange={(event) => setDraft({ ...draft, seo_title: event.target.value })}
                  placeholder="Shipping & delivery — MUSE"
                />
              </AdminField>
              <AdminField label="SEO description" htmlFor="page-seo-desc" error={errors.seo_description?.[0]}>
                <AdminTextarea
                  id="page-seo-desc"
                  value={draft.seo_description}
                  onChange={(event) => setDraft({ ...draft, seo_description: event.target.value })}
                  rows={2}
                  placeholder="Delivery times, fees and everything you need to know."
                />
              </AdminField>
            </div>
          </div>

          <AdminToggleField
            label="Published"
            description="Publish to make this page visible at /pages/{slug}."
            checked={draft.is_published}
            onCheckedChange={(checked) => setDraft({ ...draft, is_published: checked })}
          />
        </div>
      </AdminModal>

      <AdminConfirm
        open={Boolean(confirm)}
        onOpenChange={(open) => (!open ? setConfirm(null) : null)}
        title="Delete page?"
        description={`“${confirm?.title ?? "This page"}” will be permanently removed.`}
        confirmLabel="Delete page"
        loading={remove.isPending}
        onConfirm={() => (confirm ? remove.mutate(confirm.id) : null)}
      />
    </div>
  );
}

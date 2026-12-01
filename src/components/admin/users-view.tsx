"use client";

import { useMemo, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { KeyRound, Pencil, Plus, ShieldCheck, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { admin, ApiError } from "@/lib/api";
import { useAdminList, useRefreshAdmin } from "@/lib/admin";
import type { AdminAccount, Role } from "@/lib/types";
import { formatDate, initials } from "@/lib/utils";
import { useAdminAuth } from "./admin-auth";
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
  AdminSelect,
  AdminTableSkeleton,
  AdminToggleField,
} from "./admin-ui";

interface UserDraft {
  name: string;
  email: string;
  phone: string;
  password: string;
  role_id: string;
  is_active: boolean;
}

const emptyDraft: UserDraft = {
  name: "",
  email: "",
  phone: "",
  password: "",
  role_id: "",
  is_active: true,
};

const ROLE_BLURBS: Record<string, string> = {
  super_admin: "Full access to every module, including admin accounts.",
  product_manager: "Catalogue, inventory, coupons and reviews.",
  order_manager: "Orders, fulfilment and customers.",
  content_manager: "Banners, pages, settings and reviews.",
};

export function UsersView() {
  const usersQuery = useAdminList<AdminAccount>("users", "/admin/users");
  const rolesQuery = useAdminList<Role>("roles", "/admin/roles");
  const refresh = useRefreshAdmin();
  const { user: currentUser } = useAdminAuth();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<AdminAccount | null>(null);
  const [draft, setDraft] = useState<UserDraft>(emptyDraft);
  const [errors, setErrors] = useState<Record<string, string[]>>({});
  const [banner, setBanner] = useState<string | null>(null);
  const [confirm, setConfirm] = useState<AdminAccount | null>(null);

  const users = useMemo(() => usersQuery.data?.data ?? [], [usersQuery.data]);

  const roleSummary = useMemo(
    () => (rolesQuery.data?.data ?? []).filter((role) => role.slug !== "customer"),
    [rolesQuery.data],
  );

  const save = useMutation({
    mutationFn: (payload: Record<string, unknown>) =>
      editing
        ? admin.put<AdminAccount>(`/admin/users/${editing.id}`, payload)
        : admin.post<AdminAccount>("/admin/users", payload),
    onSuccess: (result) => {
      toast.success(result.message);
      void refresh("users");
      close();
    },
    onError: (error) => {
      if (error instanceof ApiError) {
        setErrors(error.errors ?? {});
        setBanner(error.message);
      } else {
        setBanner("We could not save this account.");
      }
    },
  });

  const remove = useMutation({
    mutationFn: (id: number) => admin.delete(`/admin/users/${id}`),
    onSuccess: (result) => {
      toast.success(result.message);
      setConfirm(null);
      void refresh("users");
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
    setDraft({ ...emptyDraft, role_id: roleSummary[0] ? String(roleSummary[0].id) : "" });
    setErrors({});
    setBanner(null);
    setDialogOpen(true);
  }

  function openEdit(account: AdminAccount) {
    setEditing(account);
    setDraft({
      name: account.name,
      email: account.email,
      phone: account.phone ?? "",
      password: "",
      role_id: account.role_id ? String(account.role_id) : account.role ? String(account.role.id) : "",
      is_active: account.is_active ?? true,
    });
    setErrors({});
    setBanner(null);
    setDialogOpen(true);
  }

  function submit() {
    setBanner(null);
    setErrors({});

    const payload: Record<string, unknown> = {
      name: draft.name.trim(),
      email: draft.email.trim(),
      phone: draft.phone.trim() || null,
      role_id: draft.role_id ? Number(draft.role_id) : null,
      is_active: draft.is_active,
    };

    if (draft.password) payload.password = draft.password;
    if (!editing && !draft.password) {
      setErrors({ password: ["A password is required for a new account."] });
      return;
    }

    save.mutate(payload);
  }

  return (
    <div className="space-y-5">
      <AdminPageHeader
        eyebrow="System"
        title="Admin users"
        description="Who has the keys to the studio, and how much of it they can touch."
        action={
          <Button variant="admin" size="sm" onClick={openCreate} disabled={roleSummary.length === 0}>
            <Plus className="h-3.5 w-3.5" /> New admin
          </Button>
        }
      />

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_280px]">
        <AdminPanel className="p-0">
          {usersQuery.isError ? (
            <AdminError message="We could not load admin accounts." onRetry={() => void usersQuery.refetch()} />
          ) : usersQuery.isLoading ? (
            <AdminTableSkeleton rows={5} cols={4} />
          ) : users.length === 0 ? (
            <AdminEmpty
              title="No admin accounts yet"
              description="Invite a teammate and choose what they can manage."
              action={
                <Button variant="admin" size="sm" onClick={openCreate}>
                  <Plus className="h-3.5 w-3.5" /> New admin
                </Button>
              }
            />
          ) : (
            <TableWrap className="rounded-none border-0">
              <Table>
                <THead>
                  <TR className="hover:bg-transparent">
                    <TH>Member</TH>
                    <TH>Email</TH>
                    <TH>Role</TH>
                    <TH>Status</TH>
                    <TH>Added</TH>
                    <TH className="text-right">Actions</TH>
                  </TR>
                </THead>
                <TBody>
                  {users.map((account) => {
                    const isSelf = currentUser?.id === account.id;
                    return (
                      <TR key={account.id}>
                        <TD>
                          <div className="flex items-center gap-2.5">
                            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-admin-accent/15 text-[11px] font-medium text-admin-accent">
                              {initials(account.name)}
                            </span>
                            <span className="min-w-0">
                              <span className="flex items-center gap-1.5 text-sm text-admin-text">
                                <span className="truncate">{account.name}</span>
                                {isSelf ? (
                                  <span className="rounded bg-admin-soft px-1.5 py-0.5 text-[9px] uppercase tracking-[0.12em] text-admin-muted">
                                    You
                                  </span>
                                ) : null}
                              </span>
                              {account.phone ? (
                                <span className="mt-0.5 block text-[11px] text-admin-muted">{account.phone}</span>
                              ) : null}
                            </span>
                          </div>
                        </TD>
                        <TD className="text-xs text-admin-muted">{account.email}</TD>
                        <TD>
                          <Badge variant={account.role?.slug === "super_admin" ? "gold" : "neutral"}>
                            {account.role?.name ?? "—"}
                          </Badge>
                        </TD>
                        <TD>
                          <Badge variant={account.is_active ? "success" : "neutral"}>
                            {account.is_active ? "Active" : "Disabled"}
                          </Badge>
                        </TD>
                        <TD className="whitespace-nowrap text-xs text-admin-muted">
                          {account.created_at ? formatDate(account.created_at) : "—"}
                        </TD>
                        <TD>
                          <div className="flex items-center justify-end gap-1">
                            <Button
                              variant="adminGhost"
                              size="iconSm"
                              aria-label={`Edit ${account.name}`}
                              onClick={() => openEdit(account)}
                            >
                              <Pencil className="h-3.5 w-3.5" />
                            </Button>
                            <Button
                              variant="adminGhost"
                              size="iconSm"
                              className="text-danger hover:bg-danger/10 hover:text-danger"
                              aria-label={`Delete ${account.name}`}
                              disabled={isSelf}
                              title={isSelf ? "You cannot delete your own account." : undefined}
                              onClick={() => setConfirm(account)}
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </Button>
                          </div>
                        </TD>
                      </TR>
                    );
                  })}
                </TBody>
              </Table>
            </TableWrap>
          )}
        </AdminPanel>

        <aside className="space-y-3">
          <div className="rounded-lg border border-admin-line bg-admin-panel p-4">
            <div className="mb-3 flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-admin-muted" />
              <h2 className="text-[11px] uppercase tracking-[0.16em] text-admin-muted">Roles</h2>
            </div>
            {rolesQuery.isLoading ? (
              <div className="space-y-3">
                {Array.from({ length: 4 }).map((_, index) => (
                  <div key={index} className="h-12 animate-pulse rounded bg-admin-soft" />
                ))}
              </div>
            ) : roleSummary.length === 0 ? (
              <p className="text-xs text-admin-muted">Roles are unavailable right now.</p>
            ) : (
              <ul className="space-y-3">
                {roleSummary.map((role) => (
                  <li key={role.id} className="border-b border-admin-line pb-3 last:border-0 last:pb-0">
                    <p className="text-[13px] font-medium text-admin-text">{role.name}</p>
                    <p className="mt-0.5 text-[11px] leading-relaxed text-admin-muted">
                      {ROLE_BLURBS[role.slug] ?? "Scoped to its assigned modules."}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <div className="rounded-lg border border-admin-line bg-admin-soft/50 p-4">
            <p className="flex items-center gap-2 text-[11px] uppercase tracking-[0.14em] text-admin-muted">
              <KeyRound className="h-3.5 w-3.5" /> Password hygiene
            </p>
            <p className="mt-2 text-[11px] leading-relaxed text-admin-muted">
              Setting a new password signs that member out of every device. Use at least eight characters.
            </p>
          </div>
        </aside>
      </div>

      <AdminModal
        open={dialogOpen}
        onOpenChange={(open) => (open ? setDialogOpen(true) : close())}
        title={editing ? "Edit admin account" : "New admin account"}
        description={
          editing
            ? "Update details, change the role or reset the password."
            : "Create credentials and choose what this member can manage."
        }
        footer={
          <>
            <Button variant="adminOutline" size="sm" onClick={close} disabled={save.isPending}>
              Cancel
            </Button>
            <Button variant="admin" size="sm" onClick={submit} loading={save.isPending}>
              {editing ? "Save account" : "Create account"}
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          {banner ? (
            <p className="rounded-md border border-danger/30 bg-danger/10 px-3 py-2 text-xs text-danger">{banner}</p>
          ) : null}

          <div className="grid gap-4 sm:grid-cols-2">
            <AdminField label="Full name" htmlFor="user-name" error={errors.name?.[0]}>
              <AdminInput
                id="user-name"
                value={draft.name}
                onChange={(event) => setDraft({ ...draft, name: event.target.value })}
                placeholder="Nour Haddad"
                autoComplete="off"
              />
            </AdminField>
            <AdminField label="Email" htmlFor="user-email" error={errors.email?.[0]}>
              <AdminInput
                id="user-email"
                type="email"
                value={draft.email}
                onChange={(event) => setDraft({ ...draft, email: event.target.value })}
                placeholder="nour@shopmuse.com"
                autoComplete="off"
              />
            </AdminField>
            <AdminField label="Phone" htmlFor="user-phone" error={errors.phone?.[0]}>
              <AdminInput
                id="user-phone"
                value={draft.phone}
                onChange={(event) => setDraft({ ...draft, phone: event.target.value })}
                placeholder="+961 70 000 000"
              />
            </AdminField>
            <AdminField label="Role" htmlFor="user-role" error={errors.role_id?.[0]}>
              <AdminSelect
                id="user-role"
                value={draft.role_id}
                onChange={(event) => setDraft({ ...draft, role_id: event.target.value })}
              >
                <option value="">Select a role…</option>
                {roleSummary.map((role) => (
                  <option key={role.id} value={role.id}>
                    {role.name}
                  </option>
                ))}
              </AdminSelect>
            </AdminField>
            <AdminField
              label={editing ? "New password" : "Password"}
              htmlFor="user-password"
              error={errors.password?.[0]}
              hint={editing ? "Leave blank to keep the current password." : "At least eight characters."}
              className="sm:col-span-2"
            >
              <AdminInput
                id="user-password"
                type="password"
                value={draft.password}
                onChange={(event) => setDraft({ ...draft, password: event.target.value })}
                placeholder={editing ? "••••••••" : "Choose a strong password"}
                autoComplete="new-password"
              />
            </AdminField>
          </div>

          <div className="rounded-md border border-admin-line px-4 py-3">
            <AdminToggleField
              label="Account active"
              description="Disable to block sign-in without deleting the account."
              checked={draft.is_active}
              onCheckedChange={(checked) => setDraft({ ...draft, is_active: checked })}
            />
          </div>
        </div>
      </AdminModal>

      <AdminConfirm
        open={Boolean(confirm)}
        onOpenChange={(open) => (!open ? setConfirm(null) : null)}
        title="Remove admin account?"
        description={`“${confirm?.email ?? "This account"}” will lose access immediately and their sessions will be revoked.`}
        confirmLabel="Remove account"
        loading={remove.isPending}
        onConfirm={() => (confirm ? remove.mutate(confirm.id) : null)}
      />
    </div>
  );
}

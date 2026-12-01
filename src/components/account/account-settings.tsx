"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
import { KeyRound, UserRound } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/components/providers";
import { ApiError, store } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/form";

export function AccountSettings() {
  const { user, refresh } = useAuth();

  const [profile, setProfile] = useState({
    name: user?.name ?? "",
    email: user?.email ?? "",
    phone: user?.phone ?? "",
  });
  const [profileErrors, setProfileErrors] = useState<Record<string, string[]>>({});
  const [profileBusy, setProfileBusy] = useState(false);

  const [passwords, setPasswords] = useState({
    current_password: "",
    password: "",
    password_confirmation: "",
  });
  const [passwordErrors, setPasswordErrors] = useState<Record<string, string[]>>({});
  const [passwordBusy, setPasswordBusy] = useState(false);

  const updateProfileField =
    (key: keyof typeof profile) => (event: ChangeEvent<HTMLInputElement>) =>
      setProfile((current) => ({ ...current, [key]: event.target.value }));

  const updatePasswordField =
    (key: keyof typeof passwords) => (event: ChangeEvent<HTMLInputElement>) =>
      setPasswords((current) => ({ ...current, [key]: event.target.value }));

  async function saveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setProfileBusy(true);
    setProfileErrors({});

    try {
      const result = await store.put<{ id: number }>("/auth/profile", {
        name: profile.name.trim(),
        email: profile.email.trim(),
        phone: profile.phone.trim() || null,
      });
      void result;
      await refresh();
      toast.success("Your details have been updated.");
    } catch (error) {
      if (error instanceof ApiError && error.errors) setProfileErrors(error.errors);
      toast.error(error instanceof Error ? error.message : "Could not update your details.");
    } finally {
      setProfileBusy(false);
    }
  }

  async function savePassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPasswordBusy(true);
    setPasswordErrors({});

    try {
      await store.post("/auth/password", passwords);
      toast.success("Your password has been updated.");
      setPasswords({ current_password: "", password: "", password_confirmation: "" });
    } catch (error) {
      if (error instanceof ApiError && error.errors) setPasswordErrors(error.errors);
      toast.error(error instanceof Error ? error.message : "Could not update your password.");
    } finally {
      setPasswordBusy(false);
    }
  }

  return (
    <div className="space-y-8">
      <form onSubmit={saveProfile} className="border border-line bg-ivory p-6">
        <h2 className="flex items-center gap-2 font-serif text-2xl text-ink">
          <UserRound className="h-4 w-4 text-gold" strokeWidth={1.5} /> Personal details
        </h2>
        <p className="mt-1 text-[12px] text-stone">These appear on your orders and delivery notes.</p>

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <Field label="Full name" htmlFor="profile_name" error={profileErrors.name?.[0]}>
            <Input id="profile_name" autoComplete="name" value={profile.name} onChange={updateProfileField("name")} required />
          </Field>
          <Field label="Phone" htmlFor="profile_phone" error={profileErrors.phone?.[0]}>
            <Input id="profile_phone" type="tel" autoComplete="tel" value={profile.phone} onChange={updateProfileField("phone")} />
          </Field>
          <Field label="Email" htmlFor="profile_email" error={profileErrors.email?.[0]} className="sm:col-span-2">
            <Input
              id="profile_email"
              type="email"
              autoComplete="email"
              value={profile.email}
              onChange={updateProfileField("email")}
              required
            />
          </Field>
        </div>

        <Button type="submit" className="mt-5" loading={profileBusy}>
          Save details
        </Button>
      </form>

      <form onSubmit={savePassword} className="border border-line bg-ivory p-6">
        <h2 className="flex items-center gap-2 font-serif text-2xl text-ink">
          <KeyRound className="h-4 w-4 text-gold" strokeWidth={1.5} /> Password
        </h2>
        <p className="mt-1 text-[12px] text-stone">Choose something at least eight characters long.</p>

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <Field label="Current password" htmlFor="current_password" error={passwordErrors.current_password?.[0]} className="sm:col-span-2">
            <Input
              id="current_password"
              type="password"
              autoComplete="current-password"
              value={passwords.current_password}
              onChange={updatePasswordField("current_password")}
              required
            />
          </Field>
          <Field label="New password" htmlFor="new_password" error={passwordErrors.password?.[0]}>
            <Input
              id="new_password"
              type="password"
              autoComplete="new-password"
              value={passwords.password}
              onChange={updatePasswordField("password")}
              required
            />
          </Field>
          <Field label="Confirm new password" htmlFor="confirm_password" error={passwordErrors.password_confirmation?.[0]}>
            <Input
              id="confirm_password"
              type="password"
              autoComplete="new-password"
              value={passwords.password_confirmation}
              onChange={updatePasswordField("password_confirmation")}
              required
            />
          </Field>
        </div>

        <Button type="submit" variant="outline" className="mt-5" loading={passwordBusy}>
          Update password
        </Button>
      </form>
    </div>
  );
}

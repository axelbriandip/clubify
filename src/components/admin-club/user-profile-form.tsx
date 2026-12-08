"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { updateOwnProfile } from "@/app/admin/club/[clubId]/actions";
import { useAdminClubLocale } from "@/components/admin-club/admin-club-locale-context";
import type { ClubAdminProfile } from "@/lib/clubs";
import { getAdminClubCopy } from "@/lib/i18n/admin-club";
import type { AppLocale } from "@/lib/i18n/types";

const PROFILE_TEXT: Record<
  AppLocale,
  {
    savedToast: string;
    emailLabel: string;
    roleLabel: string;
    roleSuperAdmin: string;
    roleClubAdmin: string;
    firstNameLabel: string;
    firstNamePlaceholder: string;
    lastNameLabel: string;
    lastNamePlaceholder: string;
    jobTitleLabel: string;
    jobTitlePlaceholder: string;
    phoneLabel: string;
    phonePlaceholder: string;
    saveBtn: string;
  }
> = {
  "es-AR": {
    savedToast: "Datos actualizados.",
    emailLabel: "Email",
    roleLabel: "Rol",
    roleSuperAdmin: "SuperAdmin Grex Club",
    roleClubAdmin: "Administrador del Club",
    firstNameLabel: "Nombre",
    firstNamePlaceholder: "Tu nombre",
    lastNameLabel: "Apellido",
    lastNamePlaceholder: "Tu apellido",
    jobTitleLabel: "Cargo en el club",
    jobTitlePlaceholder: "Ej: Presidente, CM, Secretario",
    phoneLabel: "Teléfono (WhatsApp)",
    phonePlaceholder: "+54 9 11 …",
    saveBtn: "Guardar datos",
  },
  "es-ES": {
    savedToast: "Datos actualizados.",
    emailLabel: "Correo electrónico",
    roleLabel: "Rol",
    roleSuperAdmin: "SuperAdmin Grex Club",
    roleClubAdmin: "Administrador del Club",
    firstNameLabel: "Nombre",
    firstNamePlaceholder: "Tu nombre",
    lastNameLabel: "Apellidos",
    lastNamePlaceholder: "Tus apellidos",
    jobTitleLabel: "Cargo en el club",
    jobTitlePlaceholder: "Ej: Presidente, CM, Secretario",
    phoneLabel: "Teléfono (WhatsApp)",
    phonePlaceholder: "+34 600 …",
    saveBtn: "Guardar datos",
  },
  en: {
    savedToast: "Profile updated.",
    emailLabel: "Email",
    roleLabel: "Role",
    roleSuperAdmin: "Grex Club SuperAdmin",
    roleClubAdmin: "Club Administrator",
    firstNameLabel: "First name",
    firstNamePlaceholder: "Your first name",
    lastNameLabel: "Last name",
    lastNamePlaceholder: "Your last name",
    jobTitleLabel: "Club role / title",
    jobTitlePlaceholder: "e.g. President, Social Media, Secretary",
    phoneLabel: "Phone (WhatsApp)",
    phonePlaceholder: "+1 555 …",
    saveBtn: "Save profile",
  },
};

export function UserProfileForm({
  clubId,
  profile,
}: {
  clubId: string;
  profile: ClubAdminProfile;
}) {
  const router = useRouter();
  const adminLocale = useAdminClubLocale();
  const _copy = getAdminClubCopy(adminLocale);
  void _copy;
  const t = PROFILE_TEXT[adminLocale];
  const [pending, startTransition] = useTransition();

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    startTransition(async () => {
      const result = await updateOwnProfile(clubId, formData);
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      toast.success(result.message ?? t.savedToast);
      router.refresh();
    });
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="up-email">{t.emailLabel}</Label>
          <Input
            id="up-email"
            value={profile.email ?? ""}
            disabled
            readOnly
            className="bg-muted/60"
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="up-role">{t.roleLabel}</Label>
          <Input
            id="up-role"
            value={
              profile.role === "SUPERADMIN"
                ? t.roleSuperAdmin
                : t.roleClubAdmin
            }
            disabled
            readOnly
            className="bg-muted/60"
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="up-first-name">{t.firstNameLabel}</Label>
          <Input
            id="up-first-name"
            name="first_name"
            defaultValue={profile.first_name ?? ""}
            placeholder={t.firstNamePlaceholder}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="up-last-name">{t.lastNameLabel}</Label>
          <Input
            id="up-last-name"
            name="last_name"
            defaultValue={profile.last_name ?? ""}
            placeholder={t.lastNamePlaceholder}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="up-job-title">{t.jobTitleLabel}</Label>
          <Input
            id="up-job-title"
            name="job_title"
            defaultValue={profile.job_title ?? ""}
            placeholder={t.jobTitlePlaceholder}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="up-phone">{t.phoneLabel}</Label>
          <Input
            id="up-phone"
            name="phone"
            type="tel"
            defaultValue={profile.phone ?? ""}
            placeholder={t.phonePlaceholder}
          />
        </div>
      </div>

      <div className="flex justify-end">
        <Button type="submit" disabled={pending}>
          {pending && <Loader2 className="animate-spin" />}
          {t.saveBtn}
        </Button>
      </div>
    </form>
  );
}

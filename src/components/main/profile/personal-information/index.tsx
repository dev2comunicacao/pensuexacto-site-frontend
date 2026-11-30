"use client";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { PencilIcon } from "@/icons";
import { cn } from "@/utils";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import EditPersonalInfoDialog from "./edit-dialog";
import InfoField from "./info-field";
import { PersonalInfo, PersonalInfoCardProps } from "./types";

export default function PersonalInformationSection({
  data,
  className,
  roleLabel,
}: PersonalInfoCardProps) {
  const router = useRouter();
  const [profileData, setProfileData] = useState<PersonalInfo>(data);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const initialLetter = profileData.firstName?.trim()
    ? profileData.firstName.trim()[0].toUpperCase()
    : profileData.email.trim()[0]?.toUpperCase() ?? "U";

  async function saveProfile(updatedProfile: PersonalInfo) {
    const response = await fetch("/api/admin/auth/me", {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ name: updatedProfile.fullName, email: updatedProfile.email }),
    });
    if (!response.ok) {
      const messages: Record<number, string> = {
        400: "Confira o nome e o e-mail informados.",
        401: "Sua sessão expirou. Entre novamente.",
        409: "Este e-mail já está sendo usado por outra conta.",
      };
      throw new Error(messages[response.status] ?? "Não foi possível salvar os dados do perfil.");
    }
    const saved = await response.json() as { name: string; email: string };
    const [firstName = "", ...lastNameParts] = saved.name.trim().split(/\s+/);
    setProfileData({
      ...updatedProfile,
      fullName: saved.name,
      firstName,
      lastName: lastNameParts.join(" "),
      email: saved.email,
    });
    router.refresh();
    toast.success("Perfil atualizado com sucesso.");
  }

  return (
    <>
      <Card
        className={cn(
          "relative overflow-hidden border border-gray-200 p-5 sm:p-6 lg:p-7 dark:border-gray-700",
          className,
        )}
      >
        {/* Top Header Row: Title & Edit Button */}
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-base font-semibold text-gray-800 sm:text-lg dark:text-white/90">
            Informações pessoais
          </h2>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setIsDialogOpen(true)}
            className="h-9 gap-2 px-3.5"
          >
            <PencilIcon className="size-4.5" />
            <span>Editar</span>
          </Button>
        </div>

        {/* Profile Pic & Basic Meta */}
        <div className="mt-2 flex items-center gap-4 sm:gap-6">
          <Avatar className="size-16 shrink-0 sm:size-20">
            {profileData.avatarUrl && <AvatarImage src={profileData.avatarUrl} alt={profileData.fullName || "Foto do perfil"} />}
            <AvatarFallback className="bg-brand-400 text-xl font-medium text-white sm:text-2xl dark:bg-brand-400 dark:text-white">
              {initialLetter}
            </AvatarFallback>
          </Avatar>

          <div className="flex flex-col gap-1">
            <h3 className="text-base font-semibold text-gray-800 sm:text-lg dark:text-white/90">
              {profileData.fullName}
            </h3>

            <div className="flex flex-wrap items-center gap-2 text-xs text-gray-500 sm:text-sm dark:text-gray-400">
              <span>{roleLabel ?? profileData.role}</span>
              {profileData.location && <><span className="inline-block h-3.5 w-px bg-gray-300 dark:bg-gray-700" /><span>{profileData.location}</span></>}
            </div>
          </div>
        </div>

        {/* Details & Social Links Grid */}
        <div className="mt-2 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          <InfoField label="Nome" value={profileData.fullName} />
          <InfoField label="E-mail" value={profileData.email} />
          <InfoField label="Perfil de acesso" value={roleLabel ?? profileData.role} />
        </div>
      </Card>

      {/* Edit Personal Information Dialog */}
      <EditPersonalInfoDialog
        isOpen={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        initialData={profileData}
        onSave={saveProfile}
      />
    </>
  );
}

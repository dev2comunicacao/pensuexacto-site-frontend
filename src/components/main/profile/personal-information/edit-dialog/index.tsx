"use client";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { PersonalInfo } from "../types";
import PersonalDetailsFields from "./personal-details-fields";
import { personalInfoSchema, type PersonalInfoFormData } from "./schema";

interface EditPersonalInfoDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  initialData: PersonalInfo;
  onSave: (data: PersonalInfo) => Promise<void>;
}

export default function EditPersonalInfoDialog({
  isOpen,
  onOpenChange,
  initialData,
  onSave,
}: EditPersonalInfoDialogProps) {
  const [submitError, setSubmitError] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<PersonalInfoFormData>({
    resolver: zodResolver(personalInfoSchema),
    values: {
      firstName: initialData.firstName,
      lastName: initialData.lastName,
      email: initialData.email,
    },
    mode: "onTouched",
  });

  const handleOpenChange = (open: boolean) => {
    if (open) setSubmitError("");
    onOpenChange(open);
  };

  const onSubmit = async (formData: PersonalInfoFormData) => {
    const updatedFullName =
      `${formData.firstName.trim()} ${formData.lastName.trim()}`.trim();
    setSubmitError("");
    try {
      await onSave({
        ...initialData,
        fullName: updatedFullName,
        firstName: formData.firstName.trim(),
        lastName: formData.lastName.trim(),
        email: formData.email.trim(),
      });
      handleOpenChange(false);
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : "Não foi possível atualizar seu perfil.");
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogContent closeLabel="Fechar" className="max-h-[90vh] w-full overflow-hidden p-0 sm:max-w-2xl">
        <ScrollArea scrollbars="vertical" className="max-h-[90vh]">
          <div className="p-6 sm:p-8">
            <DialogHeader className="gap-1 sm:gap-2">
              <DialogTitle className="text-xl font-semibold text-gray-800 sm:text-2xl dark:text-white/90">
                Editar informações pessoais
              </DialogTitle>
              <DialogDescription className="text-sm text-gray-500 dark:text-gray-400">
                Atualize seus dados para manter seu perfil em dia.
              </DialogDescription>
            </DialogHeader>

            <form
              onSubmit={handleSubmit(onSubmit)}
              className="mt-4 space-y-6"
              noValidate
            >
              <PersonalDetailsFields register={register} errors={errors} />
              {submitError && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700 dark:bg-red-950/40 dark:text-red-300">{submitError}</p>}

              {/* Footer Actions */}
              <div className="flex flex-col-reverse justify-end gap-3 pt-3 sm:flex-row">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => handleOpenChange(false)}
                  disabled={isSubmitting}
                >
                  Fechar
                </Button>
                <Button type="submit" disabled={isSubmitting}>
                  {isSubmitting ? "Salvando…" : "Salvar alterações"}
                </Button>
              </div>
            </form>
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}

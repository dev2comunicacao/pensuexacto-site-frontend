"use client";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { changePasswordSchema } from "./schema";
import type { ChangePasswordFormData, ChangePasswordModalProps } from "./types";
import { toast } from "sonner";
import { useRouter } from "@/i18n/navigation";

export default function ChangePasswordModal({
  isOpen,
  onOpenChange,
}: ChangePasswordModalProps) {
  const router = useRouter();
  const [submitError, setSubmitError] = useState("");
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ChangePasswordFormData>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: {
      newPassword: "",
      confirmPassword: "",
    },
    mode: "onTouched",
  });

  useEffect(() => {
    if (isOpen) {
      reset({
        newPassword: "",
        confirmPassword: "",
      });
    }
  }, [isOpen, reset]);

  const handleOpenChange = (open: boolean) => {
    if (open) setSubmitError("");
    onOpenChange(open);
  };

  const onSubmit = async (data: ChangePasswordFormData) => {
    setSubmitError("");
    try {
      const response = await fetch("/api/admin/auth/me/password", {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ newPassword: data.newPassword }),
      });
      if (!response.ok) {
        const messages: Record<number, string> = {
          400: "A senha deve ter pelo menos 8 caracteres.",
          401: "Sua sessão expirou. Entre novamente.",
        };
        throw new Error(messages[response.status] ?? "Não foi possível alterar sua senha.");
      }
      toast.success("Senha alterada. Entre novamente com sua nova senha.");
      await fetch("/api/auth/signout", { method: "POST" }).catch(() => undefined);
      onOpenChange(false);
      router.replace("/login?reason=signed-out");
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : "Não foi possível alterar sua senha.");
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogContent closeLabel="Fechar" className="max-w-[calc(100%-2rem)] rounded-3xl p-6 sm:max-w-146 sm:p-10">
        <DialogHeader className="gap-2 pe-14 text-start">
          <DialogTitle className="text-xl sm:text-2xl font-semibold text-gray-800 dark:text-white/90">
            Alterar senha
          </DialogTitle>
          <DialogDescription className="text-sm text-gray-500 dark:text-gray-400">
            Use uma senha forte para proteger sua conta.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
          <Field data-invalid={Boolean(errors.newPassword)} className="gap-1.5">
            <FieldLabel>Nova senha</FieldLabel>
            <Input
              type="password"
              {...register("newPassword")}
              placeholder="Digite sua nova senha"
              aria-invalid={errors.newPassword ? "true" : undefined}
            />
            <FieldError errors={[errors.newPassword]} />
          </Field>

          {submitError && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700 dark:bg-red-950/40 dark:text-red-300">{submitError}</p>}

          <Field data-invalid={Boolean(errors.confirmPassword)} className="gap-1.5">
            <FieldLabel>Confirmar nova senha</FieldLabel>
            <Input
              type="password"
              {...register("confirmPassword")}
              placeholder="Digite novamente sua nova senha"
              aria-invalid={errors.confirmPassword ? "true" : undefined}
            />
            <FieldError errors={[errors.confirmPassword]} />
          </Field>

          <DialogFooter className="mx-0 mb-0 gap-3 p-0 pt-2 sm:justify-end">
            <DialogClose
              render={
                <Button variant="outline" type="button">
                  Fechar
                </Button>
              }
            />
            <Button type="submit" disabled={isSubmitting}>
              Salvar alterações
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

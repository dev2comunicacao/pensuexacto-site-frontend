import { z } from "zod";

export const changePasswordSchema = z
  .object({
    newPassword: z
      .string()
      .trim()
      .min(8, "A nova senha deve ter pelo menos 8 caracteres."),
    confirmPassword: z
      .string()
      .trim()
      .min(1, "Confirme sua nova senha."),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "As senhas não coincidem.",
    path: ["confirmPassword"],
  });

export type ChangePasswordFormData = z.infer<typeof changePasswordSchema>;

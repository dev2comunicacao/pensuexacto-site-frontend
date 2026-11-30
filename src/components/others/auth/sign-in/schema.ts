import { z } from "zod";

export const signInSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, "Informe seu e-mail.")
    .max(254, "O e-mail deve ter no máximo 254 caracteres.")
    .email("Informe um e-mail válido."),
  password: z
    .string()
    .min(4, "A senha deve ter pelo menos 4 caracteres.")
    .max(128, "A senha deve ter no máximo 128 caracteres."),
  keepLoggedIn: z.boolean().optional(),
});

export type SignInFormData = z.infer<typeof signInSchema>;

import { z } from "zod";

export const personalInfoSchema = z.object({
  firstName: z.string().trim().min(1, "Informe seu nome."),
  lastName: z.string().trim(),
  email: z
    .string()
    .trim()
    .min(1, "Informe seu e-mail.")
    .email("Informe um e-mail válido."),
});

export type PersonalInfoFormData = z.infer<typeof personalInfoSchema>;

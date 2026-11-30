import { z } from 'zod';

export const signinSchema = z.object({
  email: z.string().trim().email('Informe um e-mail válido.').max(254, 'O e-mail deve ter no máximo 254 caracteres.'),
  password: z.string().min(4, 'A senha deve ter pelo menos 4 caracteres.').max(128, 'A senha deve ter no máximo 128 caracteres.'),
});

export const forgotPasswordSchema = z.object({
  email: z.string().trim().email('Informe um e-mail válido.').max(254, 'O e-mail deve ter no máximo 254 caracteres.'),
});

export const resetPasswordSchema = z.object({
  token: z.string().length(64, 'O token de redefinição não é válido.').regex(/^[a-f0-9]{64}$/i, 'O token de redefinição não é válido.'),
  newPassword: z.string().min(8, 'A senha deve ter pelo menos 8 caracteres.').max(128, 'A senha deve ter no máximo 128 caracteres.'),
});

const smtpHostname = /^(?=.{1,253}$)(?:[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?)(?:\.(?:[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?))*$/;

export const smtpSettingsSchema = z.object({
  host: z.string().trim().min(1, 'Informe o servidor SMTP.').max(253, 'O servidor deve ter no máximo 253 caracteres.').regex(smtpHostname, 'Informe um nome de servidor válido.'),
  port: z.number({ error: 'Informe uma porta válida.' }).int('A porta deve ser um número inteiro.').min(1, 'A porta deve ser maior que zero.').max(65535, 'A porta máxima é 65535.'),
  secure: z.boolean(),
  username: z.string().trim().min(1, 'Informe o usuário SMTP.').max(254, 'O usuário deve ter no máximo 254 caracteres.'),
  password: z.string().max(1024, 'A senha deve ter no máximo 1024 caracteres.'),
  fromAddress: z.string().trim().email('Informe um e-mail remetente válido.').max(254, 'O e-mail deve ter no máximo 254 caracteres.'),
});

export const smtpTestSchema = z.object({
  email: z.string().trim().email('Informe um e-mail válido para o teste.').max(254, 'O e-mail deve ter no máximo 254 caracteres.'),
});

export type SigninValues = z.infer<typeof signinSchema>;
export type ForgotPasswordValues = z.infer<typeof forgotPasswordSchema>;
export type ResetPasswordValues = z.infer<typeof resetPasswordSchema>;
export type SmtpSettingsValues = z.infer<typeof smtpSettingsSchema>;
export type SmtpTestValues = z.infer<typeof smtpTestSchema>;

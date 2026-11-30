import { z } from 'zod';

export const siteSettingsFormSchema = z.object({
  address: z.string().trim().max(200, 'Use no máximo 200 caracteres.'),
  neighborhood: z.string().trim().max(120, 'Use no máximo 120 caracteres.'),
  city: z.string().trim().max(120, 'Use no máximo 120 caracteres.'),
  postalCode: z.string(),
  email: z.string().trim(),
  phones: z.array(z.object({ id: z.string().optional(), number: z.string(), type: z.enum(['FIXED', 'WHATSAPP']) })).max(20, 'Adicione no máximo 20 telefones.'),
  weekdaySchedule: z.string().trim().min(1, 'Informe os horários de segunda a sexta ou escreva “Fechado”.').max(300, 'Use no máximo 300 caracteres.'),
  weekendSchedule: z.string().trim().min(1, 'Informe os horários de sábado, domingo e feriados ou escreva “Fechado”.').max(300, 'Use no máximo 300 caracteres.'),
  logoUrl: z.string().nullable(),
});

export type SiteSettingsFormValues = z.infer<typeof siteSettingsFormSchema>;

export function validateSiteSettingsSection(section: 'logo' | 'endereco' | 'contato' | 'horarios', values: SiteSettingsFormValues) {
  const issues: { path: (string | number)[]; message: string }[] = [];
  if (section === 'endereco') {
    for (const [key, label] of [['address', 'Informe o endereço.'], ['neighborhood', 'Informe o bairro.'], ['city', 'Informe a cidade.']] as const) {
      if (!values[key].trim()) issues.push({ path: [key], message: label });
    }
    if (!/^\d{5}-?\d{3}$/.test(values.postalCode)) issues.push({ path: ['postalCode'], message: 'Informe um CEP válido.' });
  }
  if (section === 'contato') {
    if (values.email && (!z.string().email().safeParse(values.email).success || values.email.length > 254)) {
      issues.push({ path: ['email'], message: 'Informe um e-mail válido.' });
    }
    values.phones.forEach((phone, index) => {
      if (!/^\d{10,11}$/.test(phone.number.replace(/\D/g, ''))) issues.push({ path: ['phones', index, 'number'], message: 'Informe um telefone válido com DDD.' });
    });
  }
  return issues;
}

export function createSiteSettingsSchema(section: 'logo' | 'endereco' | 'contato' | 'horarios') {
  return siteSettingsFormSchema.superRefine((values, context) => {
    for (const issue of validateSiteSettingsSection(section, values)) context.addIssue({ code: 'custom', path: issue.path, message: issue.message });
  });
}

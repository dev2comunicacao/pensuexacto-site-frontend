'use client';

import { FileInput } from '@/components/ui/file-input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useEffect, useState } from 'react';
import { useObjectUrl } from '@/hooks/use-object-url';
import { Controller, useFieldArray, useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { createSiteSettingsSchema, type SiteSettingsFormValues } from './schema';
import { SettingsNavigation } from './settings-navigation';

type Section = 'logo' | 'endereco' | 'contato' | 'horarios';
type SettingsResponse = SiteSettingsFormValues;
const blank: SiteSettingsFormValues = { address: '', neighborhood: '', city: '', postalCode: '', email: '', phones: [], weekdaySchedule: '', weekendSchedule: '', logoUrl: null };
const labels: Record<Section, string> = { logo: 'Logo', endereco: 'Endereço', contato: 'Contato', horarios: 'Horário de funcionamento' };
const inputClass = 'mt-2 w-full rounded-xl border border-stone-300 bg-white px-3 py-2.5 text-gray-900 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15 aria-invalid:border-red-400 disabled:bg-stone-100 dark:border-gray-700 dark:bg-[#171b29] dark:text-blue-200 dark:placeholder:text-gray-500 dark:focus:border-blue-500 dark:disabled:bg-gray-800';
const imageTypes = ['image/jpeg', 'image/png', 'image/webp'];

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`/api/admin/site-settings${path}`, {
    ...init,
    headers: init?.body instanceof FormData ? init.headers : { 'content-type': 'application/json', ...init?.headers },
    cache: 'no-store',
  });
  const data = await response.json().catch(() => ({})) as T & { message?: string | string[] };
  if (!response.ok) throw new Error(Array.isArray(data.message) ? data.message.join(' ') : data.message ?? 'Não foi possível concluir a operação.');
  return data;
}

function digits(value: string) { return value.replace(/\D/g, ''); }
function formatPostalCode(value: string) {
  const postalCode = digits(value).slice(0, 8);
  return postalCode.length > 5 ? `${postalCode.slice(0, 5)}-${postalCode.slice(5)}` : postalCode;
}
function formatFileSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}
function maskPhone(value: string) {
  const number = digits(value).slice(0, 11);
  if (number.length > 10) return `(${number.slice(0, 2)}) ${number.slice(2, 7)}-${number.slice(7)}`;
  if (number.length > 6) return `(${number.slice(0, 2)}) ${number.slice(2, 6)}-${number.slice(6)}`;
  return number;
}

export function SiteSettingsForm({ section }: { section: Section }) {
  const [file, setFile] = useState<File | null>(null);
  const [fileInputKey, setFileInputKey] = useState(0);
  const [fileError, setFileError] = useState('');
  const [logoSaved, setLogoSaved] = useState(false);
  const [logoVersion, setLogoVersion] = useState(0);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const schema = createSiteSettingsSchema(section);
  const form = useForm<SiteSettingsFormValues>({ resolver: zodResolver(schema), defaultValues: blank, mode: 'onTouched' });
  const phones = useFieldArray({ control: form.control, name: 'phones' });
  const currentLogoUrl = useWatch({ control: form.control, name: 'logoUrl' });
  const { reset } = form;
  const { errors, isSubmitting } = form.formState;
  const [selectedPreview, setPreviewFile] = useObjectUrl();

  useEffect(() => {
    let active = true;
    void request<SettingsResponse>('').then((data) => {
      if (active) reset({
        ...blank,
        ...data,
        postalCode: formatPostalCode(data.postalCode ?? ''),
        phones: (data.phones ?? []).map((phone) => ({ ...phone, number: maskPhone(phone.number) })),
      });
    }).catch((reason: unknown) => {
      if (active) setLoadError(reason instanceof Error ? reason.message : 'Não foi possível carregar as configurações.');
    }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [reset]);

  function selectFile(selected: File | null) {
    setFile(null);
    setPreviewFile(null);
    setFileError('');
    if (!selected) return;
    if (!imageTypes.includes(selected.type)) { setFileError('Selecione uma imagem JPEG, PNG ou WebP.'); return; }
    if (selected.size > 5 * 1024 * 1024) { setFileError('A imagem deve ter no máximo 5 MB.'); return; }
    setFile(selected);
    setPreviewFile(selected);
  }

  async function save(values: SiteSettingsFormValues) {
    form.clearErrors('root.server');
    try {
      if (section === 'logo') {
        if (!file) {
          toast.success('A logo atual foi mantida.');
          return;
        }
        const body = new FormData();
        body.set('logo', file);
        const updatedLogo = await request<{ logoUrl: string }>('/logo', { method: 'PATCH', body });
        form.setValue('logoUrl', updatedLogo.logoUrl);
        setFile(null);
        setPreviewFile(null);
        setFileInputKey((key) => key + 1);
        setLogoSaved(true);
        setLogoVersion((version) => version + 1);
      } else if (section === 'endereco') {
        await request('/address', { method: 'PATCH', body: JSON.stringify({ address: values.address.trim(), neighborhood: values.neighborhood.trim(), city: values.city.trim(), postalCode: digits(values.postalCode) }) });
      } else if (section === 'contato') {
        await request('/contact', { method: 'PATCH', body: JSON.stringify({ email: values.email.trim(), phones: values.phones.map(({ number, type }) => ({ number: digits(number), type })) }) });
      } else {
        await request('/hours', { method: 'PATCH', body: JSON.stringify({ weekdaySchedule: values.weekdaySchedule.trim(), weekendSchedule: values.weekendSchedule.trim() }) });
      }
      toast.success(`${labels[section]} atualizado${section === 'horarios' ? 's' : ''} com sucesso.`);
    } catch (reason) {
      const message = reason instanceof Error ? reason.message : 'Não foi possível salvar as configurações.';
      form.setError('root.server', { message });
      toast.error(message);
    }
  }

  function errorText(message?: string) { return message ? <span role="alert" className="mt-1 block text-xs text-red-600">{message}</span> : null; }
  const register = form.register;

  return <section className="max-w-4xl space-y-7">
    <SettingsNavigation />
    <header>
      <p className="text-sm font-semibold uppercase tracking-[0.16em] text-blue-700 dark:text-blue-500">Configurações</p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight text-gray-900 dark:text-white">{labels[section]}</h1>
      <p className="mt-2 text-sm text-stone-600 dark:text-gray-400">Gerencie as informações públicas do site.</p>
    </header>

    {loadError && <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-800 dark:bg-red-950/40 dark:text-red-300">{loadError}</p>}
    {loading ? <p role="status" className="rounded-2xl border border-stone-200 bg-white p-6 text-gray-700 dark:border-gray-800 dark:bg-white/[0.03] dark:text-gray-300">Carregando configurações…</p> : <form noValidate onSubmit={form.handleSubmit(save)} className="space-y-5 rounded-2xl border border-stone-200 bg-white p-5 shadow-sm sm:p-7 dark:border-gray-800 dark:bg-white/[0.03]">
      {form.formState.errors.root?.server && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700 dark:bg-red-950/40 dark:text-red-300">{form.formState.errors.root.server.message}</p>}

      {section === 'logo' && <div className="grid gap-5 lg:grid-cols-[minmax(220px,320px)_minmax(0,1fr)]">
        <div className="order-1 min-w-0 lg:order-2">
          <label htmlFor="site-logo" className="block text-sm font-medium text-gray-900 dark:text-white">Nova logo <span className="text-xs font-normal text-gray-500">(opcional)</span>
            <FileInput key={fileInputKey} id="site-logo" accept="image/jpeg,image/png,image/webp" aria-invalid={Boolean(fileError)} aria-describedby="site-logo-help site-logo-error" onChange={(event) => selectFile(event.currentTarget.files?.[0] ?? null)} />
          </label>
          <p id="site-logo-help" className="mt-2 text-xs text-gray-500">JPEG, PNG ou WebP; máximo de 5 MB. Deixe vazio para manter a logo atual.</p>
          {fileError && errorText(fileError)}
          {file ? <div className="mt-3 rounded-lg border border-gray-200 bg-gray-50 p-3 text-sm dark:border-gray-700 dark:bg-gray-900"><p className="break-all font-medium text-gray-800 dark:text-white">{file.name}</p><p className="mt-1 text-xs text-gray-500">Nova imagem · {formatFileSize(file.size)}</p></div> : currentLogoUrl || logoSaved ? <div className="mt-3 rounded-lg border border-gray-200 bg-gray-50 p-3 text-sm dark:border-gray-700 dark:bg-gray-900"><p className="font-medium text-gray-800 dark:text-white">Logo atual</p></div> : <p className="mt-3 text-xs text-gray-500">Nenhuma logo cadastrada.</p>}
        </div>
        <div className="order-2 min-w-0 lg:order-1">
          <div className="mb-2 flex items-center justify-between gap-2"><span className="text-sm font-medium text-gray-900 dark:text-white">Pré-visualização</span><span className="text-xs text-gray-500">{file ? 'Nova logo' : currentLogoUrl || logoSaved ? 'Logo atual' : 'Sem logo'}</span></div>
          <div className="flex aspect-[4/3] w-full max-w-[320px] items-center justify-center overflow-hidden rounded-xl border border-gray-200 bg-gray-50 p-3 dark:border-gray-700 dark:bg-gray-900">
            {selectedPreview || currentLogoUrl || logoSaved ? <img src={selectedPreview || `/api/admin${currentLogoUrl}?v=${logoVersion}`} alt={file ? 'Pré-visualização da nova logo' : 'Pré-visualização da logo atual'} width={640} height={480} className="h-auto w-auto max-h-full max-w-full rounded-lg object-contain" /> : <p className="max-w-56 text-center text-sm text-gray-400">A pré-visualização da logo aparecerá aqui.</p>}
          </div>
        </div>
      </div>}

      {section === 'endereco' && <div className="grid gap-5 sm:grid-cols-2">
        {([['address', 'Endereço'], ['neighborhood', 'Bairro'], ['city', 'Cidade']] as const).map(([name, label]) => <label key={name} htmlFor={`site-${name}`} className="block text-sm font-medium text-stone-700 dark:text-blue-200">{label}<input id={`site-${name}`} className={inputClass} aria-invalid={Boolean(errors[name])} aria-describedby={`site-${name}-error`} {...register(name)} />{errorText(errors[name]?.message)}</label>)}
        <label htmlFor="site-postal-code" className="block text-sm font-medium text-stone-700 dark:text-blue-200">CEP<Controller control={form.control} name="postalCode" render={({ field }) => <input id="site-postal-code" className={inputClass} inputMode="numeric" maxLength={9} placeholder="00000-000" value={formatPostalCode(field.value)} onChange={(event) => field.onChange(formatPostalCode(event.target.value))} onBlur={field.onBlur} ref={field.ref} aria-invalid={Boolean(errors.postalCode)} aria-describedby="site-postal-code-error" />} />{errorText(errors.postalCode?.message)}</label>
      </div>}

      {section === 'contato' && <div className="space-y-5">
        <label htmlFor="site-email" className="block text-sm font-medium text-stone-700 dark:text-blue-200">E-mail <span className="font-normal text-stone-500 dark:text-gray-400">(opcional)</span><input id="site-email" className={inputClass} type="email" autoComplete="email" aria-invalid={Boolean(errors.email)} aria-describedby="site-email-error" {...register('email')} />{errorText(errors.email?.message)}</label>
        <div className="space-y-3">
          <div className="flex items-center justify-between"><h2 className="font-semibold text-gray-900 dark:text-white">Telefones</h2><button type="button" onClick={() => phones.append({ number: '', type: 'FIXED' })} className="rounded-xl border border-blue-600 px-4 py-2 text-sm font-semibold text-blue-700 hover:bg-blue-50 dark:text-blue-300 dark:hover:bg-blue-500/10">Adicionar telefone</button></div>
          {phones.fields.map((phone, index) => <div key={phone.id} className="grid items-end gap-3 sm:grid-cols-[1fr_180px_auto]">
            <label htmlFor={`site-phone-${index}`} className="block text-sm text-gray-700 dark:text-blue-200">Telefone<Controller control={form.control} name={`phones.${index}.number`} render={({ field }) => <input id={`site-phone-${index}`} className={inputClass} inputMode="tel" placeholder="(00) 00000-0000" value={maskPhone(field.value ?? '')} onChange={(event) => field.onChange(maskPhone(event.target.value))} onBlur={field.onBlur} ref={field.ref} aria-invalid={Boolean(errors.phones?.[index]?.number)} aria-describedby={`site-phone-${index}-error`} />} />{errorText(errors.phones?.[index]?.number?.message)}</label>
            <label htmlFor={`site-phone-type-${index}`} className="block text-sm text-gray-700 dark:text-blue-200">Tipo<Controller control={form.control} name={`phones.${index}.type`} render={({ field }) => <Select value={field.value} onValueChange={(value) => { if (value) field.onChange(value); }} items={[{ value: 'FIXED', label: 'Fixo' }, { value: 'WHATSAPP', label: 'WhatsApp' }]}><SelectTrigger id={`site-phone-type-${index}`} className="mt-2 w-full" aria-label={`Tipo do telefone ${index + 1}`} onBlur={field.onBlur}><SelectValue /></SelectTrigger><SelectContent><SelectItem value="FIXED">Fixo</SelectItem><SelectItem value="WHATSAPP">WhatsApp</SelectItem></SelectContent></Select>} /></label>
            <button type="button" onClick={() => phones.remove(index)} className="h-[42px] rounded-xl border border-red-200 px-4 text-sm text-red-700 dark:border-red-900 dark:text-red-300 dark:hover:bg-red-950/30">Remover</button>
          </div>)}
          {errors.phones?.message && errorText(errors.phones.message)}
        </div>
      </div>}

      {section === 'horarios' && <div className="space-y-5">
        <label htmlFor="site-weekday-schedule" className="block text-sm font-medium text-gray-700 dark:text-blue-200">Segunda a sexta-feira<input id="site-weekday-schedule" type="text" maxLength={300} placeholder="Ex.: 08h30 às 12h e 13h às 17h30" className={inputClass} aria-invalid={Boolean(errors.weekdaySchedule)} aria-describedby="site-weekday-schedule-help site-weekday-schedule-error" {...register('weekdaySchedule')} />{errorText(errors.weekdaySchedule?.message)}<span id="site-weekday-schedule-help" className="mt-1 block text-xs font-normal text-gray-500 dark:text-gray-400">Informe os períodos de atendimento ou escreva “Fechado”.</span></label>
        <label htmlFor="site-weekend-schedule" className="block text-sm font-medium text-gray-700 dark:text-blue-200">Sábado, domingo e feriados<input id="site-weekend-schedule" type="text" maxLength={300} placeholder="Ex.: Fechado" className={inputClass} aria-invalid={Boolean(errors.weekendSchedule)} aria-describedby="site-weekend-schedule-help site-weekend-schedule-error" {...register('weekendSchedule')} />{errorText(errors.weekendSchedule?.message)}<span id="site-weekend-schedule-help" className="mt-1 block text-xs font-normal text-gray-500 dark:text-gray-400">Informe os períodos de atendimento ou escreva “Fechado”.</span></label>
      </div>}

      <div className="flex justify-end border-t border-stone-100 pt-5 dark:border-gray-800"><button type="submit" disabled={isSubmitting || loading || Boolean(loadError)} className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60">{isSubmitting ? 'Salvando…' : 'Salvar alterações'}</button></div>
    </form>}
  </section>;
}

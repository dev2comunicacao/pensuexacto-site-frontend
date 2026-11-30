'use client';

import { useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { smtpSettingsSchema, smtpTestSchema, type SmtpSettingsValues, type SmtpTestValues } from '@/lib/validation/forms';

type SmtpConfig = { configured: boolean; host: string; port: number; secure: boolean; username: string; fromAddress: string; passwordLength: number };

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`/api/admin/smtp-config${path}`, {
    ...init,
    headers: { 'content-type': 'application/json', ...init?.headers },
    cache: 'no-store',
  });
  const data = await response.json().catch(() => ({})) as T & { message?: string | string[] };
  if (!response.ok) throw new Error(Array.isArray(data.message) ? data.message.join(' ') : data.message ?? 'Não foi possível concluir a operação.');
  return data;
}

export function SmtpSettings() {
  const [config, setConfig] = useState<SmtpConfig | null>(null);
  const [loadingConfig, setLoadingConfig] = useState(true);
  const [feedback, setFeedback] = useState<{ kind: 'success' | 'error'; text: string } | null>(null);
  const settingsSchema = useMemo(() => smtpSettingsSchema.superRefine((values, context) => {
    if (!config?.configured && !values.password.trim()) {
      context.addIssue({ code: 'custom', path: ['password'], message: 'A senha é obrigatória na primeira configuração.' });
    }
  }), [config?.configured]);
  const settingsForm = useForm<SmtpSettingsValues>({
    resolver: zodResolver(settingsSchema),
    defaultValues: { host: '', port: 587, secure: false, username: '', password: '', fromAddress: '' },
  });
  const testForm = useForm<SmtpTestValues>({
    resolver: zodResolver(smtpTestSchema),
    defaultValues: { email: '' },
  });
  const { reset: resetSettings } = settingsForm;

  useEffect(() => {
    let active = true;
    void request<SmtpConfig>('').then((next) => {
      if (!active) return;
      setConfig(next);
      resetSettings({
        host: next.host,
        port: next.port,
        secure: next.secure,
        username: next.username,
        password: '',
        fromAddress: next.fromAddress,
      });
    }).catch((error: unknown) => {
      if (active) setFeedback({ kind: 'error', text: error instanceof Error ? error.message : 'Não foi possível carregar a configuração.' });
    }).finally(() => { if (active) setLoadingConfig(false); });
    return () => { active = false; };
  }, [resetSettings]);

  async function save(values: SmtpSettingsValues) {
    settingsForm.clearErrors('root');
    setFeedback(null);
    try {
      const next = await request<SmtpConfig>('', {
        method: 'PATCH',
        body: JSON.stringify({ ...values, password: values.password || undefined }),
      });
      setConfig(next);
      resetSettings({ ...values, password: '' });
      setFeedback({ kind: 'success', text: 'Configuração SMTP salva.' });
    } catch (error) {
      settingsForm.setError('root.server', { message: error instanceof Error ? error.message : 'Não foi possível salvar a configuração.' });
    }
  }

  async function testDelivery(values: SmtpTestValues) {
    testForm.clearErrors('root');
    setFeedback(null);
    try {
      const result = await request<{ message: string }>('/test', { method: 'POST', body: JSON.stringify(values) });
      toast.success(result.message);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'O teste de envio falhou.');
    }
  }

  const fields: { key: 'host' | 'port' | 'username' | 'fromAddress'; label: string; type: string }[] = [
    { key: 'host', label: 'Servidor SMTP', type: 'text' },
    { key: 'port', label: 'Porta', type: 'number' },
    { key: 'username', label: 'Usuário', type: 'text' },
    { key: 'fromAddress', label: 'E-mail remetente', type: 'email' },
  ];

  return <div className="max-w-4xl space-y-7">
    <div>
      <p className="text-sm font-semibold uppercase tracking-[0.16em] text-blue-700 dark:text-blue-500">Configurações</p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight text-gray-900 dark:text-white">Servidor SMTP</h1>
      <p className="mt-2 max-w-2xl text-sm leading-6 text-stone-600 dark:text-gray-400">Configure o serviço usado para recuperação de senha e outras mensagens da plataforma.</p>
    </div>
    {feedback && <p role={feedback.kind === 'error' ? 'alert' : 'status'} className={`rounded-xl px-4 py-3 text-sm ${feedback.kind === 'error' ? 'bg-red-50 text-red-800' : 'bg-blue-50 text-blue-800'}`}>{feedback.text}</p>}
    <form noValidate onSubmit={settingsForm.handleSubmit(save)} className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm sm:p-7 dark:border-gray-800 dark:bg-white/[0.03]">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-2 border-b border-stone-100 pb-4 dark:border-gray-800">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Configuração do servidor</h2>
        <span className={`rounded-full px-3 py-1 text-xs font-semibold ${config?.configured ? 'bg-blue-50 text-blue-800 dark:bg-blue-500/10 dark:text-blue-300' : 'bg-stone-100 text-stone-600 dark:bg-gray-800 dark:text-gray-300'}`}>{loadingConfig ? 'Carregando…' : config?.configured ? 'Configurado' : 'Não configurado'}</span>
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        {fields.map(({ key, label, type }) => {
          const fieldError = settingsForm.formState.errors[key]?.message;
          return <label key={key} className="block text-sm font-medium text-stone-700 dark:text-blue-200">{label}<input type={type} min={key === 'port' ? 1 : undefined} max={key === 'port' ? 65535 : undefined} aria-invalid={Boolean(fieldError)} {...settingsForm.register(key, key === 'port' ? { valueAsNumber: true } : undefined)} className={`mt-2 w-full rounded-xl border bg-white px-3 py-2.5 text-gray-900 outline-none focus:ring-2 dark:bg-[#171b29] dark:text-blue-200 ${fieldError ? 'border-red-400 focus:border-red-500 focus:ring-red-500/10' : 'border-stone-300 focus:border-blue-600 focus:ring-blue-600/15 dark:border-gray-700 dark:focus:border-blue-500'}`} />{fieldError && <span role="alert" className="mt-1 block text-xs text-red-600">{fieldError}</span>}</label>;
        })}
        <label className="block text-sm font-medium text-stone-700 dark:text-blue-200">Senha SMTP<input type="password" autoComplete="new-password" placeholder={config?.configured ? 'Em branco mantém a senha atual' : 'Informe a senha SMTP'} aria-invalid={Boolean(settingsForm.formState.errors.password)} {...settingsForm.register('password')} className={`mt-2 w-full rounded-xl border bg-white px-3 py-2.5 text-gray-900 outline-none focus:ring-2 dark:bg-[#171b29] dark:text-blue-200 ${settingsForm.formState.errors.password ? 'border-red-400 focus:border-red-500 focus:ring-red-500/10' : 'border-stone-300 focus:border-blue-600 focus:ring-blue-600/15 dark:border-gray-700 dark:focus:border-blue-500'}`} /><span className="mt-1 block text-xs font-normal text-stone-500 dark:text-gray-400">A senha salva nunca é exibida. {config?.configured ? `Indicador: ${config.passwordLength} caracteres.` : 'Necessária para a primeira configuração.'}</span>{settingsForm.formState.errors.password && <span role="alert" className="mt-1 block text-xs text-red-600">{settingsForm.formState.errors.password.message}</span>}</label>
      </div>
      <label className="mt-5 flex items-center gap-3 text-sm font-medium text-stone-700 dark:text-blue-200"><input type="checkbox" {...settingsForm.register('secure')} className="size-4 rounded border-stone-300 accent-blue-600 dark:border-gray-700" />Usar conexão segura SSL/TLS</label>
      {settingsForm.formState.errors.root?.server && <p role="alert" className="mt-4 text-sm text-red-600">{settingsForm.formState.errors.root.server.message}</p>}
      <div className="mt-6 flex justify-end border-t border-stone-100 pt-5 dark:border-gray-800"><button type="submit" disabled={loadingConfig || settingsForm.formState.isSubmitting} className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60">{settingsForm.formState.isSubmitting ? 'Salvando…' : 'Salvar configuração'}</button></div>
    </form>
    <form noValidate onSubmit={testForm.handleSubmit(testDelivery)} className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm sm:p-7 dark:border-gray-800 dark:bg-white/[0.03]">
      <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Teste de envio</h2>
      <p className="mt-1 text-sm text-stone-600 dark:text-gray-400">Envie uma mensagem de teste usando as configurações salvas.</p>
      <div className="mt-4 flex flex-col gap-3 sm:flex-row"><div className="min-w-0 flex-1"><input aria-label="E-mail de destino do teste" type="email" placeholder="E-mail que receberá a mensagem" aria-invalid={Boolean(testForm.formState.errors.email)} {...testForm.register('email')} className={`w-full rounded-xl border px-3 py-2.5 text-gray-900 outline-none focus:ring-2 dark:bg-[#171b29] dark:text-blue-200 ${testForm.formState.errors.email ? 'border-red-400 focus:border-red-500 focus:ring-red-500/10' : 'border-stone-300 focus:border-blue-600 focus:ring-blue-600/15 dark:border-gray-700 dark:focus:border-blue-500'}`} />{testForm.formState.errors.email && <p role="alert" className="mt-1 text-xs text-red-600">{testForm.formState.errors.email.message}</p>}</div><button type="submit" disabled={loadingConfig || !config?.configured || testForm.formState.isSubmitting} className="rounded-xl border border-blue-600 px-5 py-2.5 text-sm font-semibold text-blue-700 hover:bg-blue-50 disabled:opacity-50 dark:text-blue-300 dark:hover:bg-blue-500/10">{testForm.formState.isSubmitting ? 'Enviando…' : 'Enviar teste'}</button></div>
      {testForm.formState.errors.root?.server && <p role="alert" className="mt-3 text-sm text-red-600">{testForm.formState.errors.root.server.message}</p>}
    </form>
  </div>;
}

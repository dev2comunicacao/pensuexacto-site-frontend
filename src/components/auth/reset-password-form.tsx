'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { resetPasswordSchema, type ResetPasswordValues } from '@/lib/validation/forms';

export function ResetPasswordForm() {
  const [token, setToken] = useState('');
  const [complete, setComplete] = useState(false);
  const { register, handleSubmit, setValue, setError, clearErrors, formState: { errors, isSubmitting } } = useForm<ResetPasswordValues>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { token: '', newPassword: '' },
  });

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const fragment = new URLSearchParams(window.location.hash.slice(1));
    const resetToken = params.get('token') ?? fragment.get('token') ?? '';
    if (/^[a-f0-9]{64}$/i.test(resetToken)) setValue('token', resetToken);
    queueMicrotask(() => setToken(resetToken));
  }, [setValue]);

  async function submit(values: ResetPasswordValues) {
    clearErrors('root');
    try {
      const response = await fetch('/api/auth/reset-password', {
        method: 'POST', headers: { 'content-type': 'application/json' },
        body: JSON.stringify(values),
      });
      const result = await response.json() as { message?: string };
      if (!response.ok) {
        setError('root.server', { message: result.message ?? 'O link expirou ou não é válido.' });
        return;
      }
      setComplete(true);
    } catch (cause) {
      setError('root.server', { message: cause instanceof Error ? cause.message : 'Não foi possível redefinir a senha.' });
    }
  }

  if (!token && !complete) return <div className="mt-8 space-y-5"><p role="alert" className="rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-900">O link de redefinição está ausente ou expirou.</p><Link href="/forgot-password" className="block text-sm text-blue-600 hover:text-blue-700 dark:text-blue-400">Solicitar outro link</Link></div>;
  if (complete) return <div className="mt-8 space-y-5"><p role="status" className="rounded-lg bg-blue-50 px-3 py-2 text-sm text-blue-800 dark:bg-blue-500/10 dark:text-blue-300">Senha redefinida. Você já pode entrar com a nova senha.</p><Link href="/login" className="block text-sm text-blue-600 hover:text-blue-700 dark:text-blue-400">Ir para o login</Link></div>;

  return <form noValidate onSubmit={handleSubmit(submit)} className="mt-8 space-y-5">
    <input type="hidden" {...register('token')} />
    <div><label htmlFor="reset-password" className="mb-1.5 block text-sm font-medium text-gray-800 dark:text-white/90">Nova senha <span className="text-red-500">*</span></label><input id="reset-password" type="password" autoComplete="new-password" aria-invalid={Boolean(errors.newPassword)} aria-describedby={errors.newPassword ? 'reset-password-error' : undefined} className="h-11 w-full rounded-lg border border-gray-300 bg-transparent px-4 text-sm text-gray-800 outline-none transition focus:border-blue-500 focus:ring-3 focus:ring-blue-500/10 dark:border-gray-700 dark:text-white/90" {...register('newPassword')} />{errors.newPassword && <p id="reset-password-error" role="alert" className="mt-1.5 text-sm text-red-600">{errors.newPassword.message}</p>}</div>
    {errors.token && <p role="alert" className="text-sm text-red-600">{errors.token.message}</p>}
    {errors.root?.server && <p role="alert" className="text-sm text-red-600">{errors.root.server.message}</p>}
    <button disabled={isSubmitting} className="h-11 w-full rounded-lg bg-blue-600 px-4 text-sm font-medium text-white transition hover:bg-blue-700 disabled:opacity-60">{isSubmitting ? 'Salvando…' : 'Redefinir senha'}</button>
  </form>;
}

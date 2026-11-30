'use client';

import { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { forgotPasswordSchema, type ForgotPasswordValues } from '@/lib/validation/forms';

export function ForgotPasswordForm() {
  const [sent, setSent] = useState(false);
  const { register, handleSubmit, setError, clearErrors, formState: { errors, isSubmitting } } = useForm<ForgotPasswordValues>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: '' },
  });

  async function submit(values: ForgotPasswordValues) {
    clearErrors('root');
    setSent(false);
    try {
      const response = await fetch('/api/auth/forgot-password', {
        method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(values),
      });
      if (!response.ok) {
        setError('root.server', { message: 'Não foi possível concluir agora. Tente novamente em instantes.' });
        return;
      }
      setSent(true);
    } catch (cause) {
      setError('root.server', { message: cause instanceof Error ? cause.message : 'Não foi possível concluir agora.' });
    }
  }

  return <form noValidate onSubmit={handleSubmit(submit)} className="mt-8 space-y-5">
    <div><label htmlFor="recovery-email" className="mb-1.5 block text-sm font-medium text-gray-800 dark:text-white/90">E-mail <span className="text-red-500">*</span></label><input id="recovery-email" type="email" autoComplete="email" placeholder="seu@email.com" aria-invalid={Boolean(errors.email)} aria-describedby={errors.email ? 'recovery-email-error' : undefined} className="h-11 w-full rounded-lg border border-gray-300 bg-transparent px-4 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-blue-500 focus:ring-3 focus:ring-blue-500/10 dark:border-gray-700 dark:text-white/90" {...register('email')} />{errors.email && <p id="recovery-email-error" role="alert" className="mt-1.5 text-sm text-red-600">{errors.email.message}</p>}</div>
    {sent && <p role="status" className="text-sm text-blue-700 dark:text-blue-400">Se houver uma conta com esse e-mail, enviaremos as instruções para redefinir a senha.</p>}
    {errors.root?.server && <p role="alert" className="text-sm text-red-600">{errors.root.server.message}</p>}
    <button disabled={isSubmitting} className="h-11 w-full rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600 disabled:opacity-60">{isSubmitting ? 'Enviando…' : 'Enviar link de redefinição'}</button>
  </form>;
}

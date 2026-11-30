'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { signinSchema, type SigninValues } from '@/lib/validation/forms';

export function SigninForm({ returnTo = '/dashboard' }: { returnTo?: string }) {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const { register, handleSubmit, setError, clearErrors, reset, formState: { errors, isSubmitting } } = useForm<SigninValues>({
    resolver: zodResolver(signinSchema),
    defaultValues: { email: '', password: '' },
  });

  async function submit(values: SigninValues) {
    clearErrors('root');
    try {
      const response = await fetch('/api/auth/signin', {
        method: 'POST', headers: { 'content-type': 'application/json' },
        body: JSON.stringify(values),
      });
      const result = await response.json() as { message?: string };
      if (!response.ok) {
        const message = result.message === 'Invalid credentials.'
          ? 'E-mail ou senha incorretos.'
          : result.message === 'The service is temporarily unavailable.'
            ? 'O serviço está temporariamente indisponível. Tente novamente em instantes.'
            : 'Não foi possível entrar. Verifique seus dados e tente novamente.';
        setError('root.server', { message });
        return;
      }
      reset({ email: '', password: '' });
      router.replace(returnTo);
      router.refresh();
    } catch {
      setError('root.server', { message: 'Não foi possível conectar ao serviço. Tente novamente em instantes.' });
    }
  }

  return <form noValidate onSubmit={handleSubmit(submit)} className="mt-8 space-y-5">
    <div><label htmlFor="login-email" className="mb-1.5 block text-sm font-medium text-gray-800 dark:text-white/90">E-mail <span className="text-red-500">*</span></label><input id="login-email" type="email" autoComplete="username" placeholder="seu@email.com" aria-invalid={Boolean(errors.email)} aria-describedby={errors.email ? 'login-email-error' : undefined} className="h-11 w-full rounded-lg border border-gray-300 bg-transparent px-4 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-blue-500 focus:ring-3 focus:ring-blue-500/10 dark:border-gray-700 dark:text-white/90" {...register('email')} />{errors.email && <p id="login-email-error" role="alert" className="mt-1.5 text-sm text-red-600">{errors.email.message}</p>}</div>
    <div><label htmlFor="login-password" className="mb-1.5 block text-sm font-medium text-gray-800 dark:text-white/90">Senha <span className="text-red-500">*</span></label><div className="relative"><input id="login-password" type={showPassword ? 'text' : 'password'} autoComplete="current-password" placeholder="Digite sua senha" aria-invalid={Boolean(errors.password)} aria-describedby={errors.password ? 'login-password-error' : undefined} className="h-11 w-full rounded-lg border border-gray-300 bg-transparent px-4 pe-12 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-blue-500 focus:ring-3 focus:ring-blue-500/10 dark:border-gray-700 dark:text-white/90" {...register('password')} /><button type="button" onClick={() => setShowPassword((value) => !value)} aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'} className="absolute inset-y-0 right-0 flex w-12 items-center justify-center text-gray-500 dark:text-gray-400">{showPassword ? '◉' : '◎'}</button></div>{errors.password && <p id="login-password-error" role="alert" className="mt-1.5 text-sm text-red-600">{errors.password.message}</p>}</div>
    <div className="flex items-center justify-end"><Link className="text-sm text-blue-600 hover:text-blue-700 dark:text-blue-400" href="/forgot-password">Esqueci minha senha</Link></div>
    {errors.root?.server && <p role="alert" className="text-sm text-red-600">{errors.root.server.message}</p>}
    <button disabled={isSubmitting} className="h-11 w-full rounded-lg bg-blue-600 px-4 text-sm font-medium text-white transition hover:bg-blue-700 disabled:opacity-60">{isSubmitting ? 'Entrando…' : 'Entrar'}</button>
  </form>;
}

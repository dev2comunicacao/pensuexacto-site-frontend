'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';

export function SignoutButton() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  async function signout() {
    setBusy(true);
    await fetch('/api/auth/signout', { method: 'POST' });
    router.replace('/login?reason=signed-out');
    router.refresh();
  }
  return <button type="button" onClick={signout} disabled={busy} className="rounded-lg border border-stone-300 px-3 py-2 text-sm font-medium text-stone-700 hover:bg-stone-50 disabled:opacity-60">{busy ? 'Saindo…' : 'Sair'}</button>;
}

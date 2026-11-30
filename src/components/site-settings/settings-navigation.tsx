'use client';

import { Link, usePathname } from '@/i18n/navigation';

const sections = [
  { label: 'Logo', path: '/dashboard/settings/logo' },
  { label: 'Endereço', path: '/dashboard/settings/endereco' },
  { label: 'Contato', path: '/dashboard/settings/contato' },
  { label: 'Horário de funcionamento', path: '/dashboard/settings/horarios' },
] as const;

export function SettingsNavigation() {
  const pathname = usePathname();

  return <nav aria-label="Seções do site" className="flex gap-5 overflow-x-auto border-b border-gray-200 dark:border-gray-800">
    {sections.map((section) => {
      const active = pathname === section.path;
      return <Link key={section.path} href={section.path} aria-current={active ? 'page' : undefined} className={`shrink-0 border-b-2 px-1 pb-3 text-sm font-medium transition-colors ${active ? 'border-blue-600 text-blue-700 dark:text-blue-400' : 'border-transparent text-gray-600 hover:border-gray-300 hover:text-gray-900 dark:text-gray-400 dark:hover:border-gray-600 dark:hover:text-white'}`}>
        {section.label}
      </Link>;
    })}
  </nav>;
}

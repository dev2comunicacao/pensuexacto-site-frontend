import { Link } from '@/i18n/navigation';

const settingSections = [
  { title: 'Site', description: 'Logo, endereço, contato e horário de funcionamento.', href: '/dashboard/settings/site' },
  { title: 'Menu', description: 'Escolha as páginas e links exibidos no menu do site.', href: '/dashboard/settings/menu' },
  { title: 'SMTP', description: 'Configure o envio de e-mails da plataforma.', href: '/dashboard/settings/smtp' },
];

export default function SettingsPage() {
  return <section className="max-w-5xl space-y-7">
    <header>
      <p className="text-sm font-semibold uppercase tracking-[0.16em] text-blue-700 dark:text-blue-500">Painel administrativo</p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight text-gray-900 dark:text-white">Configurações</h1>
      <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">Escolha uma área para gerenciar as informações do site e da plataforma.</p>
    </header>
    <div className="grid gap-4 sm:grid-cols-2">
      {settingSections.map((item) => <Link key={item.href} href={item.href} className="rounded-2xl border border-gray-200 bg-white p-5 transition-colors hover:border-blue-300 hover:bg-blue-50/40 dark:border-gray-800 dark:bg-white/[0.03] dark:hover:border-blue-700 dark:hover:bg-blue-500/5">
        <h2 className="font-semibold text-gray-900 dark:text-white">{item.title}</h2>
        <p className="mt-2 text-sm leading-6 text-gray-600 dark:text-gray-400">{item.description}</p>
      </Link>)}
    </div>
  </section>;
}

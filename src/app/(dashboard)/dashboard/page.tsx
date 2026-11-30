import Link from "next/link";
import { cookies } from "next/headers";
import type { Metadata } from "next";
import { apiRequest } from "@/lib/api.server";
import { ACCESS_COOKIE } from "@/lib/session";
import { CartIcon, FileIcon, PageIcon, TargetIcon } from "@/icons";

export const metadata: Metadata = {
  title: "Visão geral | Pensu Exacto",
  description: "Painel do Pensu Exacto.",
};

export const instant = false;

type DashboardItem = { id: string; title: string; updatedAt: string };

async function getItems(path: `/${string}`, token: string): Promise<DashboardItem[]> {
  try {
    const items = await apiRequest<DashboardItem[]>(path, {
      headers: { authorization: `Bearer ${token}` },
      cache: "no-store",
    });
    return Array.isArray(items) ? items : [];
  } catch {
    return [];
  }
}

const metrics = [
  { label: "Calibrações", path: "/calibrations", description: "tipos de calibração cadastrados", icon: TargetIcon },
  { label: "Vendas", path: "/sales", description: "itens no catálogo de vendas", icon: CartIcon },
  { label: "Páginas", path: "/pages", description: "páginas do site", icon: PageIcon },
  { label: "Documentos", path: "/documentations", description: "documentos disponíveis", icon: FileIcon },
] as const;

const activitySources = [
  { label: "Calibrações", path: "/calibrations" },
  { label: "Vendas", path: "/sales" },
  { label: "Páginas", path: "/pages" },
  { label: "Documentos", path: "/documentations" },
  { label: "Artigos do blog", path: "/blog-posts" },
  { label: "Depoimentos", path: "/testimonials" },
  { label: "Banners", path: "/banners" },
  { label: "Parceiros", path: "/partners" },
] as const;

const shortcuts = [
  { label: "Cadastrar calibração", href: "/dashboard/calibrations/new", detail: "Adicione um serviço de calibração" },
  { label: "Cadastrar item de venda", href: "/dashboard/sales/new", detail: "Adicione um produto ao catálogo de vendas" },
  { label: "Criar página", href: "/dashboard/pages/new", detail: "Atualize o conteúdo do site" },
  { label: "Publicar artigo", href: "/dashboard/blog/new", detail: "Compartilhe novidades no blog" },
  { label: "Adicionar documento", href: "/dashboard/documentation/new", detail: "Disponibilize um arquivo" },
];

export default async function Dashboard() {
  const token = (await cookies()).get(ACCESS_COOKIE)?.value;
  const activityResults = await Promise.all(activitySources.map(({ path }) => token ? getItems(path, token) : Promise.resolve([])));
  const itemsByPath = new Map(activitySources.map(({ path }, index) => [path, activityResults[index]]));
  const recent = activitySources.flatMap((source, index) =>
    activityResults[index].map((item) => ({ ...item, source: source.label, key: `${source.path}:${item.id}` })),
  ).sort((a, b) => Date.parse(b.updatedAt) - Date.parse(a.updatedAt)).slice(0, 8);

  return (
    <div className="space-y-6 md:space-y-8">
      <div>
        <p className="text-sm font-medium text-brand-600 dark:text-brand-400">Pensu Exacto</p>
        <h1 className="mt-1 text-2xl font-semibold text-gray-900 dark:text-white">Visão geral</h1>
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">Acompanhe o conteúdo e as informações do seu site.</p>
      </div>

      <section aria-label="Resumo do sistema" className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {metrics.map((metric) => (
          <Link key={metric.label} href={`/dashboard${metric.path}`} className="group flex min-h-24 items-center gap-4 rounded-2xl border border-gray-200 bg-white p-4 transition hover:border-brand-300 hover:shadow-theme-md sm:p-5 dark:border-gray-800 dark:bg-white/[0.03] dark:hover:border-brand-800">
            <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-200"><metric.icon className="size-6" /></span>
            <div className="min-w-0">
              <p className="text-2xl font-semibold leading-tight text-gray-900 dark:text-white">{itemsByPath.get(metric.path)?.length ?? 0}</p>
              <p className="mt-1 text-sm font-medium text-gray-700 dark:text-gray-200">{metric.label}</p>
              <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">{metric.description}</p>
            </div>
          </Link>
        ))}
      </section>

      <section className="grid grid-cols-1 gap-6 xl:grid-cols-5">
        <div className="rounded-2xl border border-gray-200 bg-white p-5 sm:p-6 xl:col-span-3 dark:border-gray-800 dark:bg-white/[0.03]">
          <div className="flex items-center justify-between gap-4">
            <div><h2 className="text-lg font-semibold text-gray-900 dark:text-white">Atividade recente</h2><p className="mt-1 text-sm text-gray-500 dark:text-gray-400">Últimos conteúdos atualizados</p></div>
          </div>
          {recent.length ? (
            <ul className="mt-5 max-h-96 divide-y divide-gray-100 overflow-y-auto overscroll-contain pr-2 dark:divide-gray-800">
              {recent.map((item) => (
                <li key={item.key} className="flex items-center justify-between gap-4 py-4 first:pt-0 last:pb-0">
                  <div className="min-w-0"><p className="truncate text-sm font-medium text-gray-800 dark:text-white/90">{item.title}</p><p className="mt-1 text-xs text-gray-500 dark:text-gray-400">{item.source}</p></div>
                  <time dateTime={item.updatedAt} className="shrink-0 text-xs text-gray-500 dark:text-gray-400">{Number.isNaN(Date.parse(item.updatedAt)) ? "" : new Intl.DateTimeFormat("pt-BR", { dateStyle: "short" }).format(new Date(item.updatedAt))}</time>
                </li>
              ))}
            </ul>
          ) : <div className="mt-5 rounded-xl bg-gray-50 px-4 py-8 text-center text-sm text-gray-500 dark:bg-white/[0.02] dark:text-gray-400">Nenhuma atividade recente para mostrar.</div>}
        </div>

        <div className="rounded-2xl border border-gray-200 bg-white p-5 sm:p-6 xl:col-span-2 dark:border-gray-800 dark:bg-white/[0.03]">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Atalhos</h2>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">Ações frequentes para gerenciar o site.</p>
          <div className="mt-5 grid gap-3">
            {shortcuts.map((shortcut) => (
              <Link key={shortcut.label} href={shortcut.href} className="group flex items-center justify-between rounded-xl border border-gray-100 p-3 transition hover:border-brand-200 hover:bg-brand-50/50 dark:border-gray-800 dark:hover:border-brand-900 dark:hover:bg-brand-500/5">
                <span><span className="block text-sm font-medium text-gray-800 group-hover:text-brand-600 dark:text-white/90 dark:group-hover:text-brand-400">{shortcut.label}</span><span className="mt-1 block text-xs text-gray-500 dark:text-gray-400">{shortcut.detail}</span></span>
                <span aria-hidden="true" className="text-lg text-gray-400 transition group-hover:translate-x-0.5 group-hover:text-brand-600">→</span>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

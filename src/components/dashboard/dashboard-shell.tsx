'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { SessionUser } from '@/lib/session';
import { getRoleLabel, isAdminRole } from '@/lib/roles';
import { useTheme } from '@/contexts/theme-context';

type IconName = 'dashboard' | 'settings' | 'users' | 'events' | 'search' | 'menu' | 'close' | 'bell' | 'sun' | 'moon' | 'chevron' | 'dots' | 'logout' | 'globe' | 'arrow' | 'box' | 'calendar' | 'trend' | 'pin';

function Icon({ name, className = '' }: { name: IconName; className?: string }) {
  const paths: Record<IconName, ReactNode> = {
    dashboard: <><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/></>,
    settings: <><circle cx="12" cy="12" r="3"/><path d="m19.4 15 .1.1a1.7 1.7 0 1 1-2.4 2.4l-.1-.1a1.7 1.7 0 0 0-2.9 1.2v.2a1.7 1.7 0 1 1-3.4 0v-.2A1.7 1.7 0 0 0 7.8 17l-.1.1a1.7 1.7 0 1 1-2.4-2.4l.1-.1a1.7 1.7 0 0 0-1.2-2.9h-.2a1.7 1.7 0 1 1 0-3.4h.2A1.7 1.7 0 0 0 5.4 5.8l-.1-.1a1.7 1.7 0 1 1 2.4-2.4l.1.1a1.7 1.7 0 0 0 2.9-1.2V2a1.7 1.7 0 1 1 3.4 0v.2A1.7 1.7 0 0 0 17 3.4l.1-.1a1.7 1.7 0 1 1 2.4 2.4l-.1.1a1.7 1.7 0 0 0 1.2 2.9h.2a1.7 1.7 0 1 1 0 3.4h-.2a1.7 1.7 0 0 0-1.2 2.9Z" transform="translate(-1 -1) scale(1.08)"/></>,
    users: <><path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="10" cy="7" r="4"/><path d="M20 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/></>,
    events: <><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 11h18"/></>,
    search: <><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></>,
    menu: <><path d="M4 6h16M4 12h16M4 18h16"/></>,
    close: <><path d="m18 6-12 12M6 6l12 12"/></>,
    bell: <><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4"/></>,
    sun: <><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42"/></>,
    moon: <path d="M20.9 13A9 9 0 0 1 11 3.1 9 9 0 1 0 20.9 13Z"/>,
    chevron: <path d="m7 10 5 5 5-5"/>,
    dots: <><circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/></>,
    logout: <><path d="M10 17l5-5-5-5M15 12H3"/><path d="M12 3h6a3 3 0 0 1 3 3v12a3 3 0 0 1-3 3h-6"/></>,
    globe: <><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a15 15 0 0 1 0 18M12 3a15 15 0 0 0 0 18"/></>,
    arrow: <><path d="M7 17 17 7M7 7h10v10"/></>,
    box: <><path d="m12 3 9 5-9 5-9-5 9-5Z"/><path d="m3 8 9 5 9-5M3 8v9l9 5 9-5V8M12 13v9"/></>,
    calendar: <><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 11h18"/><path d="m9 16 2 2 4-4"/></>,
    trend: <><path d="m3 17 6-6 4 4 8-8"/><path d="M15 7h6v6"/></>,
    pin: <><path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/></>,
  };
  return <svg aria-hidden="true" className={className} width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">{paths[name]}</svg>;
}

export function DashboardShell({ user, children }: { user: SessionUser; children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const isAdmin = isAdminRole(user.roles);
  const [collapsed, setCollapsed] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(pathname.startsWith('/dashboard/settings'));
  const [search, setSearch] = useState('');
  const [showNotifications, setShowNotifications] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const { theme, toggleTheme } = useTheme();
  const dark = theme === 'dark';
  const searchRef = useRef<HTMLInputElement>(null);
  const expanded = !collapsed || hovered;

  useEffect(() => {
    const handleShortcut = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        searchRef.current?.focus();
      }
    };
    document.addEventListener('keydown', handleShortcut);
    return () => document.removeEventListener('keydown', handleShortcut);
  }, []);

  async function signout() {
    await fetch('/api/auth/signout', { method: 'POST' });
    router.replace('/login?reason=signed-out');
    router.refresh();
  }

  const navigation = (isCompact: boolean) => <>
    <div className={`mb-6 px-5 pt-8 ${isCompact ? 'px-3' : ''}`}>
      <Link href="/dashboard" className={`flex min-h-9 items-center gap-3 ${isCompact ? 'justify-center' : ''}`}>
        <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-blue-600 text-sm font-bold text-white shadow-sm">P</span>
        {!isCompact && <span className="truncate text-lg font-semibold tracking-tight text-gray-900 dark:text-white">Pensu Exacto</span>}
      </Link>
    </div>
    <nav className="no-scrollbar flex-1 overflow-y-auto px-5 pb-5">
      <p className={`mb-4 text-xs leading-5 text-gray-400 uppercase ${isCompact ? 'text-center' : ''}`}>{isCompact ? '···' : 'Menu'}</p>
      <Link href="/dashboard" onClick={() => setMobileOpen(false)} title={isCompact ? 'Painel' : undefined} className={`menu-item ${pathname === '/dashboard' ? 'menu-item-active' : 'menu-item-inactive'} ${isCompact ? 'justify-center px-2' : ''}`}>
        <Icon name="dashboard" className={`size-6 shrink-0 ${pathname === '/dashboard' ? 'menu-item-icon-active' : 'menu-item-icon-inactive'}`} />
        {!isCompact && <span className="menu-item-text">Painel</span>}
      </Link>
      {isAdmin && <div className="mt-2 space-y-1">
        {([['events', 'Eventos'], ['users', 'Usuários']] as const).map(([icon, label]) => <button key={label} type="button" disabled title="Módulo ainda não conectado" className={`menu-item menu-item-inactive cursor-not-allowed opacity-75 ${isCompact ? 'justify-center px-2' : ''}`}>
          <Icon name={icon} className="menu-item-icon-inactive size-6 shrink-0" />
          {!isCompact && <><span className="menu-item-text">{label}</span><span className="ms-auto rounded-full bg-gray-100 px-2 py-0.5 text-[10px] font-medium text-gray-400 dark:bg-gray-800">Em breve</span></>}
        </button>)}
      </div>}
      {isAdmin && <div className="mt-8">
        <p className={`mb-4 text-xs leading-5 text-gray-400 uppercase ${isCompact ? 'text-center' : ''}`}>{isCompact ? '···' : 'Configurações'}</p>
        <button type="button" onClick={() => { if (isCompact) { setCollapsed(false); setHovered(false); setSettingsOpen(true); } else setSettingsOpen((open) => !open); }} title={isCompact ? 'Configurações' : undefined} aria-expanded={settingsOpen} aria-controls="dashboard-settings-submenu" className={`menu-item menu-item-inactive ${pathname.startsWith('/dashboard/settings') ? 'menu-item-active' : ''} ${isCompact ? 'justify-center px-2' : ''}`}>
          <Icon name="settings" className={`size-6 shrink-0 ${pathname.startsWith('/dashboard/settings') ? 'menu-item-icon-active' : 'menu-item-icon-inactive'}`} />
          {!isCompact && <><span className="menu-item-text">Configurações</span><Icon name="chevron" className={`ms-auto size-5 transition-transform ${settingsOpen ? 'rotate-180 text-blue-600' : 'text-gray-400'}`} /></>}
        </button>
         {!isCompact && settingsOpen && <ul id="dashboard-settings-submenu" className="ms-9 mt-2 space-y-1 border-l border-gray-200 pl-3 dark:border-gray-800">
            {([['logo', 'Logo'], ['endereco', 'Endereço'], ['contato', 'Contato'], ['horarios', 'Horário de funcionamento'], ['menu', 'Menu'], ['smtp', 'SMTP']] as const).map(([route, label]) => <li key={route}><Link href={`/dashboard/settings/${route}`} onClick={() => setMobileOpen(false)} className={`menu-dropdown-item ${pathname === `/dashboard/settings/${route}` ? 'menu-dropdown-item-active' : 'menu-dropdown-item-inactive'}`}>{label}</Link></li>)}
        </ul>}
      </div>}
    </nav>
    {!isCompact && <div className="border-t border-gray-100 px-5 py-4 text-xs text-gray-400 dark:border-gray-800">Área administrativa</div>}
  </>;

  return <div className="min-h-screen bg-gray-50 text-gray-900 dark:bg-gray-900 dark:text-white/90">
    {mobileOpen && <button aria-label="Fechar menu" className="fixed inset-0 z-40 bg-gray-900/40 xl:hidden" onClick={() => setMobileOpen(false)} />}
    <aside onMouseEnter={() => collapsed && setHovered(true)} onMouseLeave={() => setHovered(false)} className={`fixed inset-y-0 left-0 z-50 hidden flex-col border-r border-gray-200 bg-white transition-[width] duration-300 xl:flex dark:border-gray-800 dark:bg-gray-900 ${expanded ? 'w-[290px]' : 'w-[90px]'}`}>
      {navigation(!expanded)}
    </aside>
    <aside className={`fixed inset-y-0 left-0 z-50 flex w-[290px] flex-col border-r border-gray-200 bg-white transition-transform duration-300 xl:hidden dark:border-gray-800 dark:bg-gray-900 ${mobileOpen ? 'translate-x-0' : '-translate-x-full'}`}>
      <button type="button" onClick={() => setMobileOpen(false)} aria-label="Fechar menu" className="absolute right-4 top-8 z-10 rounded-lg p-2 text-gray-500 hover:bg-gray-100 xl:hidden"><Icon name="close" /></button>
      {navigation(false)}
    </aside>
    <div className={`min-h-screen transition-[margin] duration-300 ${collapsed ? 'xl:ml-[90px]' : 'xl:ml-[290px]'}`}>
      <header className="sticky top-0 z-30 border-b border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900">
        <div className="flex min-h-[72px] flex-col justify-between xl:flex-row xl:items-center xl:px-6">
          <div className="flex w-full items-center justify-between gap-3 border-b border-gray-200 px-3 py-3 sm:gap-4 xl:w-auto xl:border-0 xl:px-0 xl:py-4 dark:border-gray-800">
            <button type="button" onClick={() => window.innerWidth >= 1280 ? setCollapsed((value) => !value) : setMobileOpen(true)} aria-label="Alternar menu" className="grid size-10 shrink-0 place-items-center rounded-lg border border-gray-200 text-gray-500 hover:bg-gray-50 xl:size-11 dark:border-gray-800 dark:text-gray-400 dark:hover:bg-white/5"><Icon name="menu" className="size-5" /></button>
            <Link href="/dashboard" className="flex items-center gap-2 xl:hidden"><span className="grid size-8 place-items-center rounded-lg bg-blue-600 text-xs font-bold text-white">P</span><span className="text-sm font-semibold text-gray-900 dark:text-white">Pensu Exacto</span></Link>
            <button type="button" onClick={() => setShowUserMenu((value) => !value)} aria-label="Abrir menu do usuário" className="grid size-10 place-items-center rounded-lg text-gray-500 hover:bg-gray-100 xl:hidden dark:hover:bg-white/5"><Icon name="dots" /></button>
            <div className="hidden xl:block">
              <label className="flex h-11 w-[430px] items-center gap-3 rounded-lg border border-gray-200 bg-transparent px-3 text-gray-500 dark:border-gray-800 dark:text-gray-400">
                <Icon name="search" className="size-5 shrink-0" />
                <input ref={searchRef} value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Buscar..." className="min-w-0 flex-1 border-0 bg-transparent p-0 text-sm text-gray-800 outline-none placeholder:text-gray-400 focus:ring-0 dark:text-white/90" />
                <kbd className="rounded-md border border-gray-200 bg-gray-50 px-1.5 py-0.5 text-[10px] text-gray-500 dark:border-gray-700 dark:bg-white/5">⌘ K</kbd>
              </label>
            </div>
          </div>
          <div className={`flex items-center justify-between gap-4 px-4 py-3 xl:justify-end xl:px-0 xl:py-4 ${showUserMenu ? 'flex' : 'hidden xl:flex'}`}>
            <div className="flex items-center gap-2">
              <button type="button" onClick={toggleTheme} aria-label="Alternar tema" className="grid size-11 place-items-center rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 dark:border-gray-800 dark:text-gray-300 dark:hover:bg-white/5"><Icon name={dark ? 'sun' : 'moon'} className="size-5" /></button>
              <div className="relative">
                <button type="button" onClick={() => setShowNotifications((value) => !value)} aria-label="Notificações" className="relative grid size-11 place-items-center rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 dark:border-gray-800 dark:text-gray-300 dark:hover:bg-white/5"><Icon name="bell" className="size-5" /><span className="absolute right-2.5 top-2 size-2 rounded-full bg-orange-400 ring-2 ring-white dark:ring-gray-900" /></button>
                {showNotifications && <div className="absolute right-0 top-14 z-50 w-72 rounded-xl border border-gray-200 bg-white p-4 shadow-theme-lg dark:border-gray-700 dark:bg-gray-900"><p className="font-semibold">Notificações</p><p className="mt-2 text-sm text-gray-500 dark:text-gray-400">Nenhuma notificação nova.</p></div>}
              </div>
            </div>
            <div className="relative">
              <button type="button" onClick={() => setShowUserMenu((value) => !value)} aria-expanded={showUserMenu} className="flex items-center gap-3 rounded-lg px-1.5 py-1 text-gray-700 hover:bg-gray-50 dark:text-gray-300 dark:hover:bg-white/5">
                <span className="grid size-11 shrink-0 place-items-center rounded-lg bg-blue-600 font-semibold text-white">{user.name.split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toUpperCase()}</span>
                 <span className="hidden text-start lg:block"><span className="block max-w-36 truncate text-sm font-medium">{user.name}</span><span className="block max-w-36 truncate text-xs text-gray-500 dark:text-gray-400">{getRoleLabel(user.roles)}</span></span>
                <Icon name="chevron" className="hidden size-4 text-gray-500 lg:block" />
              </button>
              {showUserMenu && <div className="absolute right-0 top-14 z-50 w-64 rounded-xl border border-gray-200 bg-white p-2 shadow-theme-lg dark:border-gray-700 dark:bg-gray-900"><div className="px-3 py-2"><p className="truncate text-sm font-medium">{user.name}</p><p className="truncate text-xs text-gray-500 dark:text-gray-400">{user.email}</p></div><div className="my-1 border-t border-gray-100 dark:border-gray-800" /><button type="button" onClick={signout} className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-500/10"><Icon name="logout" className="size-4" />Sair</button></div>}
            </div>
          </div>
        </div>
      </header>
      <main className="mx-auto w-full max-w-(--breakpoint-2xl) p-4 pb-20 md:p-6 md:pb-6">{children}</main>
    </div>
  </div>;
}

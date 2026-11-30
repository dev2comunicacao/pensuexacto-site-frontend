'use client';

import { useEffect, useRef, useState } from 'react';
import useSWR from 'swr';
import { toast } from 'sonner';
import { adminJsonFetcher } from '@/lib/admin-fetcher';
import { ChevronDownIcon, TrashBinIcon } from '@/icons';

type Item = { id: string; title: string; link: string; newTab: boolean; kind?: 'page' | 'custom'; depth: number };
type StoredItem = { title: string; link: string; newTab: boolean; kind?: 'page' | 'custom'; children?: StoredItem[] };
type Page = { id: string; title: string; slug: string };
type DragState = { id: string; left: number; top: number; width: number; height: number; dx: number; dy: number; idx: number; depth: number };
const INDENT = 32;
const MAX_DEPTH = 5;
const inputClass = 'w-full rounded-xl border border-stone-300 bg-white px-3 py-2.5 text-gray-900 outline-none focus:border-blue-600 dark:border-gray-700 dark:bg-[#171b29] dark:text-blue-200';

function flattenItems(items: StoredItem[]): Item[] {
  const flattened: Item[] = [];
  const visit = (item: StoredItem, depth: number) => {
    const { children = [], ...entry } = item;
    const kind = entry.kind ?? (entry.link.startsWith('/pages/') ? 'page' : undefined);
    const link = kind === 'page' ? entry.link.replace(/^\/pages(?=\/)/, '') : entry.link;
    flattened.push({ ...entry, ...(kind ? { kind } : {}), link, id: crypto.randomUUID(), depth });
    children.forEach((child) => visit(child, depth + 1));
  };
  items.forEach((item) => visit(item, 0));
  return flattened;
}

function nestItems(items: Item[]): StoredItem[] {
  const roots: (StoredItem & { children: StoredItem[] })[] = [];
  const stack: (StoredItem & { children: StoredItem[] })[] = [];
  for (const item of items) {
    const depth = item.depth;
    const nested = { title: item.title, link: item.link, newTab: item.newTab, ...(item.kind ? { kind: item.kind } : {}), children: [] as StoredItem[] };
    stack.length = Math.min(stack.length, depth);
    if (depth === 0 || stack[depth - 1] === undefined) roots.push(nested);
    else stack[depth - 1].children.push(nested);
    stack[depth] = nested;
  }
  return roots.map(({ children, ...item }) => ({ ...item, ...(children.length ? { children } : {}) }));
}

function splitItems(list: Item[], id: string) {
  const index = list.findIndex((item) => item.id === id);
  if (index < 0) return { index, end: index, others: list };
  let end = index + 1;
  while (end < list.length && list[end].depth > list[index].depth) end++;
  return { index, end, others: list.filter((_, itemIndex) => itemIndex < index || itemIndex >= end) };
}

function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(value, max));
}

function MenuItemRow({ item, placeholder = false, height, setRef, onGrab, onUpdate, onDelete }: { item: Item; placeholder?: boolean; height?: number; setRef: (id: string, element: HTMLDivElement | null) => void; onGrab: (event: React.PointerEvent<HTMLButtonElement>, id: string) => void; onUpdate: (id: string, patch: Partial<Item>) => void; onDelete: (id: string) => void }) {
  const [expanded, setExpanded] = useState(false);
  const customLink = item.kind ? item.kind === 'custom' : !item.link.startsWith('/pages/');
  return <div ref={(element) => setRef(item.id, element)} style={{ marginLeft: item.depth * INDENT, height: placeholder ? height : undefined }} className={`mb-1 overflow-hidden rounded-lg border ${placeholder ? 'border-dashed border-blue-500 bg-blue-50/70 dark:bg-blue-500/10' : 'border-gray-200 bg-white dark:border-gray-700 dark:bg-transparent'}`}>
    {!placeholder && <>
    <div className="flex items-center gap-2 px-3 py-2">
      <button type="button" onPointerDown={(event) => onGrab(event, item.id)} aria-label={`Arraste para reordenar ${item.title}`} title="Arraste para reordenar; mova para a direita para criar um submenu" className="touch-none cursor-grab rounded px-1 text-xl leading-none text-gray-400 hover:bg-gray-100 active:cursor-grabbing dark:hover:bg-white/10">⠿</button>
      <button type="button" onClick={() => setExpanded((open) => !open)} aria-expanded={expanded} aria-label={`${expanded ? 'Recolher' : 'Abrir'} opções de ${item.title}`} className="flex min-w-0 flex-1 items-center justify-between gap-2 text-start">
        <span className="min-w-0"><span className="block font-medium text-gray-900 dark:text-white">{item.title}</span><span className="block truncate text-sm text-gray-500">{item.link}{item.newTab ? ' · nova aba' : ''}</span></span>
        <ChevronDownIcon className={`size-4 shrink-0 text-gray-500 transition-transform ${expanded ? 'rotate-180' : ''}`} />
      </button>
    </div>
    {expanded && <div className="space-y-3 border-t border-gray-100 bg-gray-50 p-4 dark:border-gray-800 dark:bg-gray-900/60">
      <label className="block text-sm font-medium text-gray-700 dark:text-blue-200">Título no menu<input className={`${inputClass} mt-2`} value={item.title} onChange={(event) => onUpdate(item.id, { title: event.target.value })} maxLength={120} /></label>
      {customLink ? <>
        <label className="block text-sm font-medium text-gray-700 dark:text-blue-200">Link<input className={`${inputClass} mt-2`} value={item.link} onChange={(event) => onUpdate(item.id, { link: event.target.value })} maxLength={2048} /></label>
        <label className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300"><input type="checkbox" checked={item.newTab} onChange={(event) => onUpdate(item.id, { newTab: event.target.checked })} className="size-4 rounded border-gray-300 text-blue-600" />Abrir link em uma nova aba</label>
      </> : <p className="text-sm text-gray-600 dark:text-gray-400">Página cadastrada · o título original da página não será alterado.</p>}
      <div className="flex justify-end border-t border-gray-200 pt-3 dark:border-gray-700"><button type="button" onClick={() => onDelete(item.id)} aria-label={`Excluir ${item.title} do menu`} className="inline-flex items-center gap-2 rounded-lg border border-red-200 px-3 py-2 text-sm text-red-700 hover:bg-red-50 dark:border-red-900 dark:text-red-300 dark:hover:bg-red-950/30"><TrashBinIcon className="size-4" />Excluir</button></div>
    </div>}
    </>}
  </div>;
}

export function SiteMenuSettings() {
  const { data: pages = [], error: pagesError, isLoading: pagesLoading } = useSWR<Page[]>('/api/admin/pages', adminJsonFetcher);
  const { data: settings, error: settingsError, isLoading: settingsLoading, mutate } = useSWR<{ menuItems?: StoredItem[] }>('/api/admin/site-settings', adminJsonFetcher);
  const [items, setItems] = useState<Item[]>([]);
  const [title, setTitle] = useState('');
  const [link, setLink] = useState('');
  const [newTab, setNewTab] = useState(false);
  const [saving, setSaving] = useState(false);
  const [selectedPageIds, setSelectedPageIds] = useState<string[]>([]);
  const [drag, setDrag] = useState<DragState | null>(null);
  const itemsRef = useRef(items);
  const rowRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const setRef = (id: string, element: HTMLDivElement | null) => { rowRefs.current[id] = element; };

  useEffect(() => { itemsRef.current = items; }, [items]);

  // Load the server-persisted draft once settings arrive from SWR.
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { if (settings) setItems(flattenItems(settings.menuItems ?? [])); }, [settings]);

  function addItem(item: Omit<Item, 'id' | 'depth'>) {
    setItems((current) => [...current, { ...item, id: crypto.randomUUID(), depth: 0 }]);
  }

  function addSelectedPages() {
    const selected = new Set(selectedPageIds);
    setItems((current) => [
      ...current,
      ...pages
        .filter((page) => selected.has(page.id))
        .map((page) => ({ id: crypto.randomUUID(), title: page.title, link: `/${page.slug}`, newTab: false, kind: 'page' as const, depth: 0 })),
    ]);
    setSelectedPageIds([]);
  }

  async function save() {
    setSaving(true);
    try {
      const menuItems = nestItems(items);
      const response = await fetch('/api/admin/site-settings/menu', {
        method: 'PATCH', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ items: menuItems }),
      });
      const result = await response.json().catch(() => ({})) as { message?: string };
      if (!response.ok) throw new Error(result.message ?? 'Não foi possível salvar o menu.');
      await mutate({ ...settings, menuItems }, { revalidate: false });
      toast.success('Menu atualizado com sucesso.');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Não foi possível salvar o menu.');
    } finally { setSaving(false); }
  }

  function onGrab(event: React.PointerEvent<HTMLButtonElement>, id: string) {
    if (event.button !== 0) return;
    event.preventDefault();
    const row = rowRefs.current[id];
    if (!row) return;
    const rect = row.getBoundingClientRect();
    const start = { id, sx: event.clientX, sy: event.clientY, left: rect.left, top: rect.top, width: rect.width, height: rect.height };
    let active = false;
    let last: { idx: number; depth: number } | null = null;
    const move = (pointerEvent: PointerEvent) => {
      const dx = pointerEvent.clientX - start.sx;
      const dy = pointerEvent.clientY - start.sy;
      if (!active && Math.hypot(dx, dy) < 5) return;
      active = true;
      const list = itemsRef.current;
      const { index, others } = splitItems(list, id);
      if (index < 0) return;
      const idx = others.filter((item) => {
        const bounds = rowRefs.current[item.id]?.getBoundingClientRect();
        return bounds ? bounds.top + bounds.height / 2 < pointerEvent.clientY : false;
      }).length;
      const previous = others[idx - 1];
      const next = others[idx];
      const maxDepth = Math.min(previous ? previous.depth + 1 : 0, MAX_DEPTH);
      const minDepth = Math.min(next ? next.depth : 0, maxDepth);
      const depth = clamp(list[index].depth + Math.round(dx / INDENT), minDepth, maxDepth);
      last = { idx, depth };
      setDrag({ ...start, dx, dy, idx, depth });
    };
    const up = () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', up);
      document.body.style.userSelect = '';
      if (active && last) {
        const list = itemsRef.current;
        const { index, end, others } = splitItems(list, id);
        if (index >= 0) {
          const depthDelta = last.depth - list[index].depth;
          const block = list.slice(index, end).map((item) => ({ ...item, depth: item.depth + depthDelta }));
          setItems([...others.slice(0, last.idx), ...block, ...others.slice(last.idx)]);
        }
      }
      setDrag(null);
    };
    document.body.style.userSelect = 'none';
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
  }

  function updateItem(id: string, patch: Partial<Item>) {
    setItems((current) => current.map((item) => item.id === id ? { ...item, ...patch } : item));
  }

  function removeItem(id: string) {
    setItems((current) => {
      const { index, end } = splitItems(current, id);
      if (index < 0) return current;
      return current.flatMap((item, itemIndex) => itemIndex === index ? [] : itemIndex > index && itemIndex < end ? [{ ...item, depth: item.depth - 1 }] : [item]);
    });
  }

  let viewItems = items;
  if (drag) {
    const { index, others } = splitItems(items, drag.id);
    if (index >= 0) viewItems = [...others.slice(0, drag.idx), { ...items[index], depth: drag.depth }, ...others.slice(drag.idx)];
  }
  const draggedItem = drag ? items.find((item) => item.id === drag.id) : null;

  return <section className="max-w-4xl space-y-7">
    <header>
      <p className="text-sm font-semibold uppercase tracking-[0.16em] text-blue-700 dark:text-blue-500">Configurações</p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight text-gray-900 dark:text-white">Menu</h1>
      <p className="mt-2 text-sm text-stone-600 dark:text-gray-400">Escolha as páginas e links que serão exibidos no menu do site.</p>
    </header>
    {(pagesError || settingsError) && <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-800">Não foi possível carregar as páginas ou configurações.</p>}
    {pagesLoading || settingsLoading ? <p role="status" className="rounded-2xl border border-stone-200 bg-white p-6 dark:border-gray-800 dark:bg-white/[0.03]">Carregando menu…</p> : <>
      <div className="grid items-start gap-5 lg:grid-cols-2">
      <div className="space-y-5">
      <section className="space-y-3 rounded-2xl border border-stone-200 bg-white p-4 shadow-sm sm:p-5 dark:border-gray-800 dark:bg-white/[0.03]">
        <div><h2 className="font-semibold text-gray-900 dark:text-white">Páginas cadastradas</h2>
        <p className="mt-1 text-sm text-gray-500">Adicione ou remova páginas do menu. A ordem abaixo será mantida.</p></div>
        {pages.length === 0 ? <p className="text-sm text-gray-500">Nenhuma página cadastrada.</p> : <ul className="max-h-72 divide-y divide-gray-100 overflow-y-auto overscroll-contain pe-1 dark:divide-gray-800">
          {pages.map((page) => {
            return <li key={page.id} className="flex items-center gap-3 py-3">
              <input type="checkbox" checked={selectedPageIds.includes(page.id)} onChange={(event) => setSelectedPageIds((current) => event.target.checked ? [...current, page.id] : current.filter((id) => id !== page.id))} aria-label={`Selecionar ${page.title}`} className="size-4 shrink-0 rounded border-gray-300 text-blue-600 focus:ring-blue-600" />
              <div className="min-w-0"><p className="font-medium text-gray-900 dark:text-white">{page.title}</p><p className="text-sm text-gray-500">/{page.slug}</p></div>
            </li>;
          })}
        </ul>}
        <div className="flex justify-end border-t border-stone-100 pt-4 dark:border-gray-800"><button type="button" onClick={addSelectedPages} disabled={selectedPageIds.length === 0} className="rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50">Adicionar páginas</button></div>
      </section>
      <section className="space-y-4 rounded-2xl border border-stone-200 bg-white p-5 shadow-sm sm:p-6 dark:border-gray-800 dark:bg-white/[0.03]">
        <div><h2 className="font-semibold text-gray-900 dark:text-white">Link personalizado</h2><p className="mt-1 text-sm text-gray-500">Use para incluir destinos que não estão cadastrados como páginas.</p></div>
        <form className="grid gap-4" onSubmit={(event) => { event.preventDefault(); const cleanLink = link.trim(); if (!title.trim() || !cleanLink) return; addItem({ title: title.trim(), link: cleanLink, newTab, kind: 'custom' }); setTitle(''); setLink(''); setNewTab(false); }}>
          <label className="text-sm font-medium text-gray-700 dark:text-blue-200">Título<input className={`${inputClass} mt-2`} value={title} onChange={(event) => setTitle(event.target.value)} maxLength={120} required placeholder="Ex.: Área do cliente" /></label>
          <label className="text-sm font-medium text-gray-700 dark:text-blue-200">Link<input className={`${inputClass} mt-2`} value={link} onChange={(event) => setLink(event.target.value)} maxLength={2048} required placeholder="https://exemplo.com" /></label>
          <label className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300"><input type="checkbox" checked={newTab} onChange={(event) => setNewTab(event.target.checked)} className="size-4 rounded border-gray-300 text-blue-600" />Abrir link em uma nova aba</label>
          <div><button type="submit" className="rounded-xl border border-blue-600 px-4 py-2.5 text-sm font-semibold text-blue-700 hover:bg-blue-50 dark:text-blue-300 dark:hover:bg-blue-500/10">Adicionar link</button></div>
        </form>
      </section>
      </div>
      <div className="space-y-5">
      <section className="space-y-3 rounded-2xl border border-stone-200 bg-white p-5 shadow-sm sm:p-6 dark:border-gray-800 dark:bg-white/[0.03]">
        <h2 className="font-semibold text-gray-900 dark:text-white">Itens do menu</h2>
        {items.length === 0 ? <p className="text-sm text-gray-500">Nenhum item adicionado.</p> : <div>{viewItems.map((item) => <MenuItemRow key={item.id} item={item} placeholder={drag?.id === item.id} height={drag?.height} setRef={setRef} onGrab={onGrab} onUpdate={updateItem} onDelete={removeItem} />)}</div>}
        {drag && draggedItem && <div className="pointer-events-none fixed z-50 box-border rounded-lg border border-blue-500 bg-white px-3 py-3 shadow-xl dark:bg-gray-900" style={{ left: drag.left + drag.dx, top: drag.top + drag.dy, width: drag.width, height: drag.height, marginLeft: drag.depth * INDENT }}><span className="block truncate font-medium text-gray-900 dark:text-white">{draggedItem.title}</span><span className="block truncate text-sm text-gray-500">{draggedItem.link}{drag.depth > 0 ? <em className="ms-1 text-blue-600 dark:text-blue-400">submenu</em> : null}</span></div>}
        <div className="flex justify-end border-t border-stone-100 pt-5 dark:border-gray-800"><button type="button" onClick={() => void save()} disabled={saving || settingsLoading} className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60">{saving ? 'Salvando…' : 'Salvar menu'}</button></div>
      </section>
      </div>
      </div>
    </>}
  </section>;
}

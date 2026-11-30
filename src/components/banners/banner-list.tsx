"use client";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import FullPageLoader from "@/components/common/full-page-loader";
import { PaginationPageNumbers } from "@/components/common/pagination-page-numbers";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Link, useRouter } from "@/i18n/navigation";
import { startNavigationLoader } from "@/lib/navigation-loader";
import { ChevronDownIcon, ChevronLeftIcon, ChevronRightIcon, ChevronUpIcon, PencilIcon, SearchIcon, TrashBinIcon } from "@/icons";
import { DndContext, KeyboardSensor, PointerSensor, closestCenter, useSensor, useSensors, type DragEndEvent } from "@dnd-kit/core";
import { SortableContext, arrayMove, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import useSWR from "swr";
import { adminJsonFetcher } from "@/lib/admin-fetcher";

type Banner = { id: string; title: string; link: string | null; image: string; sortOrder: number; createdAt: string; updatedAt: string };

function SortableBannerRow({ banner, index, count, disabled, onMove, onEdit, onDelete }: { banner: Banner; index: number; count: number; disabled: boolean; onMove: (id: string, offset: number) => void; onEdit: (id: string) => void; onDelete: (banner: Banner) => void }) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({ id: banner.id, disabled });
  return <tr ref={setNodeRef} style={{ transform: CSS.Transform.toString(transform), transition, opacity: isDragging ? 0.9 : 1, position: isDragging ? "relative" : undefined, zIndex: isDragging ? 1 : undefined }} className={`bg-white dark:bg-transparent ${isDragging ? "shadow-lg ring-1 ring-brand-500/30" : ""}`}>
    <td className="w-24 px-2 py-3"><div className="flex items-center justify-center gap-0.5"><button ref={setActivatorNodeRef} type="button" {...attributes} {...listeners} disabled={disabled} aria-label={`Arraste para reordenar ${banner.title}`} title="Arraste para reorganizar" className="touch-none cursor-grab rounded px-1 text-xl leading-none text-gray-400 hover:bg-gray-100 hover:text-gray-700 active:cursor-grabbing focus-visible:ring-2 focus-visible:ring-brand-500 disabled:cursor-not-allowed disabled:opacity-40 dark:hover:bg-white/10 dark:hover:text-white">⠿</button><button type="button" disabled={index === 0 || disabled} onClick={() => onMove(banner.id, -1)} aria-label={`Mover ${banner.title} para cima`} className="rounded p-1 text-gray-500 hover:bg-gray-100 disabled:opacity-30 dark:text-gray-400 dark:hover:bg-white/10"><ChevronUpIcon className="size-4" /></button><button type="button" disabled={index === count - 1 || disabled} onClick={() => onMove(banner.id, 1)} aria-label={`Mover ${banner.title} para baixo`} className="rounded p-1 text-gray-500 hover:bg-gray-100 disabled:opacity-30 dark:text-gray-400 dark:hover:bg-white/10"><ChevronDownIcon className="size-4" /></button></div><span className="sr-only">{index + 1} de {count}</span></td>
    <td className="px-5 py-3"><img src={`/api/admin${banner.image}?v=${encodeURIComponent(banner.updatedAt)}`} alt={`Imagem de ${banner.title}`} width={120} height={48} className="h-12 w-28 rounded-lg object-cover" /></td>
    <td className="px-5 py-4 font-medium text-gray-900 dark:text-white">{banner.title}</td>
    <td className="max-w-xs truncate px-5 py-4">{banner.link ? <a href={banner.link} target="_blank" rel="noreferrer" className="text-brand-600 hover:underline">{banner.link}</a> : <span className="text-gray-400">Sem link</span>}</td>
    <td className="px-5 py-4"><div className="flex justify-center gap-2"><button type="button" onClick={() => onEdit(banner.id)} aria-label={`Editar ${banner.title}`} className="rounded-md p-2 text-gray-500 hover:bg-gray-100"><PencilIcon className="size-4" /></button><button type="button" onClick={() => onDelete(banner)} aria-label={`Excluir ${banner.title}`} className="rounded-md p-2 text-gray-500 hover:bg-red-50 hover:text-red-600"><TrashBinIcon className="size-4" /></button></div></td>
  </tr>;
}

export default function BannerList() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [reordering, setReordering] = useState(false);
  const [pageSize, setPageSize] = useState(10);
  const [page, setPage] = useState(1);
  const [pending, setPending] = useState<Banner | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);

  const { data: banners = [], error: loadError, isLoading: loading, mutate } = useSWR<Banner[]>("/api/admin/banners", adminJsonFetcher);

  const filtered = useMemo(() => {
    const q = search.trim().toLocaleLowerCase();
    return q ? banners.filter((b) => `${b.title} ${b.link}`.toLocaleLowerCase().includes(q)) : banners;
  }, [banners, search]);
  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
  const currentPage = Math.min(page, pageCount);
  const start = (currentPage - 1) * pageSize;
  const visible = filtered.slice(start, start + pageSize);
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }), useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }));

  async function saveOrder(next: Banner[]) {
    if (search.trim() || reordering) return;
    const previous = banners;
    await mutate(next, { revalidate: false }); setReordering(true); setError("");
    try {
      const response = await fetch("/api/admin/banners/reorder", { method: "PATCH", headers: { "content-type": "application/json" }, body: JSON.stringify({ ids: next.map((b) => b.id) }) });
      if (!response.ok) {
        const data = (await response.json().catch(() => null)) as { message?: string | string[] } | null;
        throw new Error(Array.isArray(data?.message) ? data.message.join(" ") : data?.message ?? "Não foi possível salvar a ordem dos banners.");
      }
      await mutate((await response.json()) as Banner[], { revalidate: false });
      toast.success("Ordem dos banners atualizada.");
    } catch (cause) {
      await mutate(previous, { revalidate: false });
      const message = cause instanceof Error ? cause.message : "Falha ao organizar os banners.";
      setError(message); toast.error(message);
    } finally { setReordering(false); }
  }
  function handleDragEnd(event: DragEndEvent) {
    if (search.trim() || reordering || !event.over || event.active.id === event.over.id) return;
    const from = banners.findIndex((b) => b.id === event.active.id);
    const to = banners.findIndex((b) => b.id === event.over?.id);
    if (from >= 0 && to >= 0) void saveOrder(arrayMove(banners, from, to));
  }
  function moveBanner(id: string, offset: number) {
    if (search.trim() || reordering) return;
    const from = banners.findIndex((banner) => banner.id === id);
    const to = from + offset;
    if (from < 0 || to < 0 || to >= banners.length) return;
    void saveOrder(arrayMove(banners, from, to));
  }
  async function remove() {
    if (!pending) return;
    setDeleting(true);
    try {
      const response = await fetch(`/api/admin/banners/${pending.id}`, { method: "DELETE" });
      if (!response.ok) throw new Error("Não foi possível excluir o banner.");
      toast.success(`“${pending.title}” foi excluído.`); setDialogOpen(false); await mutate();
    } catch (cause) { const message = cause instanceof Error ? cause.message : "Falha ao excluir o banner."; setError(message); toast.error(message); }
    finally { setDeleting(false); }
  }

  return <section className="space-y-5">
    <header className="flex flex-wrap items-center justify-between gap-3"><div><h1 className="text-2xl font-semibold text-gray-900 dark:text-white">Banners</h1><p className="mt-1 text-sm text-gray-500">Gerencie as imagens promocionais e sua ordem de exibição.</p></div><Link href="/dashboard/banners/new" className="bg-brand-500 rounded-lg px-4 py-2.5 text-sm font-medium text-white">Novo banner</Link></header>
      {(error || loadError) && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error || loadError.message}</p>}
    <div className="overflow-hidden rounded-xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/3">
      <div className="flex flex-col gap-4 border-b border-gray-200 px-5 py-4 sm:flex-row sm:items-center sm:justify-between dark:border-gray-800"><label className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300">Exibir <Select value={pageSize} onValueChange={(value) => { if (value) { setPageSize(Number(value)); setPage(1); } }} items={[10,25,50,100].map((size) => ({ value: size, label: size }))}><SelectTrigger size="sm" aria-label="Itens por página" className="w-20"><SelectValue /></SelectTrigger><SelectContent>{[10,25,50,100].map((size) => <SelectItem key={size} value={size}>{size}</SelectItem>)}</SelectContent></Select> itens</label><label className="flex h-10 w-full items-center gap-2 rounded-lg border border-gray-300 bg-white px-3 sm:max-w-72 dark:border-gray-700 dark:bg-gray-900"><SearchIcon className="size-4 text-gray-400" /><input value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} placeholder="Pesquisar..." aria-label="Pesquisar banners" className="blog-search-input min-w-0 flex-1 border-0 bg-transparent p-0 text-sm ring-0 outline-none focus:border-0 focus:ring-0 focus:outline-none" /></label></div>
      {loading ? <FullPageLoader /> : visible.length === 0 ? <p className="p-8 text-center text-sm text-gray-500">Nenhum banner encontrado.</p> : <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}><div className="overflow-x-auto"><table className="w-full min-w-[780px] text-left text-sm"><thead className="bg-gray-50 text-xs text-gray-500 dark:bg-gray-900"><tr><th className="w-24 px-2 py-3 text-center">Ordem</th><th className="px-5 py-3">Imagem</th><th className="px-5 py-3">Título</th><th className="px-5 py-3">Link de destino</th><th className="px-5 py-3 text-center">Ações</th></tr></thead><tbody className="divide-y divide-gray-100 dark:divide-gray-800"><SortableContext items={visible.map((b) => b.id)} strategy={verticalListSortingStrategy}>{visible.map((banner) => <SortableBannerRow key={banner.id} banner={banner} index={banners.findIndex((b) => b.id === banner.id)} count={banners.length} disabled={Boolean(search.trim()) || reordering} onMove={moveBanner} onEdit={(id) => { startNavigationLoader(); router.push(`/dashboard/banners/${id}`); }} onDelete={(item) => { setPending(item); setDialogOpen(true); }} />)}</SortableContext></tbody></table></div></DndContext>}
      {!loading && filtered.length > 0 && <footer className="flex flex-col gap-3 border-t border-gray-200 px-5 py-4 sm:flex-row sm:items-center sm:justify-between dark:border-gray-800"><p className="text-sm text-gray-500">Exibindo {start + 1} a {Math.min(start + pageSize, filtered.length)} de {filtered.length} banners</p><nav aria-label="Paginação de banners" className="flex items-center gap-1"><button type="button" onClick={() => setPage((v) => Math.max(1,v-1))} disabled={currentPage===1} aria-label="Página anterior" className="rounded-lg border p-2 disabled:opacity-40"><ChevronLeftIcon className="size-4" /></button><PaginationPageNumbers currentPage={currentPage} pageCount={pageCount} onPageChange={setPage} /><button type="button" onClick={() => setPage((v)=>Math.min(pageCount,v+1))} disabled={currentPage===pageCount} aria-label="Próxima página" className="rounded-lg border p-2 disabled:opacity-40"><ChevronRightIcon className="size-4" /></button></nav></footer>}
    </div>
    <Dialog open={dialogOpen} onOpenChange={(open) => { if (!open && !deleting) setDialogOpen(false); }} onOpenChangeComplete={(open) => { if (!open) setPending(null); }}><DialogContent role="alertdialog" aria-describedby="delete-banner-description" showCloseButton={false}><DialogHeader><DialogTitle>Excluir banner permanentemente?</DialogTitle><DialogDescription id="delete-banner-description">{pending && <>O banner <strong>{pending.title}</strong> e sua imagem serão removidos permanentemente.</>}</DialogDescription></DialogHeader><div className="flex justify-end gap-3 pt-2"><Button type="button" variant="outline" disabled={deleting} onClick={()=>setDialogOpen(false)}>Cancelar</Button><Button type="button" variant="destructive" disabled={deleting||!pending} onClick={()=>void remove()}>{deleting?"Excluindo…":"Excluir permanentemente"}</Button></div></DialogContent></Dialog>
  </section>;
}

"use client";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import FullPageLoader from "@/components/common/full-page-loader";
import { PaginationPageNumbers } from "@/components/common/pagination-page-numbers";
import { Link, useRouter } from "@/i18n/navigation";
import { startNavigationLoader } from "@/lib/navigation-loader";
import SaleCategoryImage from "@/components/sales/sale-category-image";
import { ChevronDownIcon, ChevronLeftIcon, ChevronRightIcon, ChevronUpIcon, PencilIcon, SearchIcon, TrashBinIcon } from "@/icons";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { DndContext, KeyboardSensor, PointerSensor, closestCenter, useSensor, useSensors, type DragEndEvent } from "@dnd-kit/core";
import { SortableContext, arrayMove, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import useSWR from "swr";
import { adminJsonFetcher } from "@/lib/admin-fetcher";

type Category = { id: string; name: string; slug: string; imageUrl: string | null; sortOrder: number; createdAt: string; updatedAt: string };

type SortableCategoryRowProps = {
  item: Category;
  index: number;
  count: number;
  disabled: boolean;
  onMove: (id: string, offset: number) => void;
  onEdit: (id: string) => void;
  onDelete: (category: Category) => void;
};

function SortableCategoryRow({ item, index, count, disabled, onMove, onEdit, onDelete }: SortableCategoryRowProps) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({ id: item.id, disabled });
  return <tr
    ref={setNodeRef}
    style={{ transform: CSS.Transform.toString(transform), transition, opacity: isDragging ? 0.9 : 1, position: isDragging ? "relative" : undefined, zIndex: isDragging ? 1 : undefined }}
    className={`bg-white dark:bg-transparent ${isDragging ? "rounded-lg shadow-lg ring-1 ring-brand-500/30" : ""}`}
  >
    <td className="px-3 py-3">
      <div className="flex items-center justify-center gap-1">
        <button
          ref={setActivatorNodeRef}
          type="button"
          {...attributes}
          {...listeners}
          disabled={disabled}
          aria-label={`Arraste para reordenar ${item.name}. Use as setas do teclado para mover.`}
          title={disabled ? "Limpe a busca antes de reorganizar" : "Arraste para reorganizar"}
          className="touch-none cursor-grab rounded px-1 text-xl leading-none text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-700 active:cursor-grabbing focus-visible:ring-2 focus-visible:ring-brand-500 disabled:cursor-not-allowed disabled:opacity-40 dark:hover:bg-white/10 dark:hover:text-white"
        >⠿</button>
        <button type="button" disabled={index === 0 || disabled} onClick={() => onMove(item.id, -1)} aria-label={`Mover ${item.name} para cima`} className="rounded p-1 text-gray-500 hover:bg-gray-100 disabled:opacity-30 dark:text-gray-400 dark:hover:bg-white/10"><ChevronUpIcon className="size-4" /></button>
        <button type="button" disabled={index === count - 1 || disabled} onClick={() => onMove(item.id, 1)} aria-label={`Mover ${item.name} para baixo`} className="rounded p-1 text-gray-500 hover:bg-gray-100 disabled:opacity-30 dark:text-gray-400 dark:hover:bg-white/10"><ChevronDownIcon className="size-4" /></button>
      </div>
    </td>
    <td className="px-3 py-3">
       {item.imageUrl ? <SaleCategoryImage src={`/api/admin${item.imageUrl}?v=${encodeURIComponent(item.updatedAt)}`} alt={`Imagem de ${item.name}`} className="size-12 rounded-lg border border-gray-200 bg-white p-1 object-contain dark:border-gray-700 dark:bg-gray-900" /> : <span className="grid size-12 place-items-center rounded-lg bg-gray-100 text-xs text-gray-400 dark:bg-gray-800">—</span>}
    </td>
    <td className="px-5 py-4 font-medium text-gray-900 dark:text-white">{item.name}</td>
    <td className="px-5 py-4 text-gray-700 dark:text-gray-300">{item.slug}</td>
    <td className="px-5 py-4 text-gray-700 dark:text-gray-300">{new Date(item.createdAt).toLocaleDateString("pt-BR")}</td>
    <td className="px-5 py-4">
      <div className="flex justify-center gap-2">
        <button type="button" onClick={() => onEdit(item.id)} aria-label={`Editar ${item.name}`} className="hover:text-brand-600 rounded-md p-2 text-gray-500 hover:bg-gray-100"><PencilIcon className="size-4" /></button>
        <button type="button" onClick={() => onDelete(item)} aria-label={`Excluir ${item.name}`} className="rounded-md p-2 text-gray-500 hover:bg-red-50 hover:text-red-600"><TrashBinIcon className="size-4" /></button>
      </div>
    </td>
  </tr>;
}

export default function SaleCategoryList() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [reordering, setReordering] = useState(false);
  const [pageSize, setPageSize] = useState(10);
  const [page, setPage] = useState(1);
  const [pending, setPending] = useState<Category | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const { data: items = [], error: loadError, isLoading: loading, mutate } = useSWR<Category[]>("/api/admin/sale-categories", adminJsonFetcher);

  const filtered = useMemo(() => {
    const query = search.trim().toLocaleLowerCase();
    return query
      ? items.filter((item) => `${item.name} ${item.slug}`.toLocaleLowerCase().includes(query))
      : items;
  }, [items, search]);
  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
  const currentPage = Math.min(page, pageCount);
  const startIndex = (currentPage - 1) * pageSize;
  const visibleItems = filtered.slice(startIndex, startIndex + pageSize);
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  async function saveOrder(ordered: Category[]) {
    if (search.trim() || reordering) return;
    const previous = items;
    await mutate(ordered, { revalidate: false });
    setReordering(true);
    setError("");
    try {
      const response = await fetch("/api/admin/sale-categories/order", {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ ids: ordered.map((item) => item.id) }),
      });
      if (!response.ok) {
        const data = (await response.json().catch(() => null)) as { message?: string | string[] } | null;
        throw new Error(Array.isArray(data?.message) ? data.message.join(" ") : data?.message ?? "Não foi possível salvar a ordem das categorias.");
      }
      await mutate((await response.json()) as Category[], { revalidate: false });
      toast.success("Ordem das categorias atualizada.");
    } catch (cause) {
      await mutate(previous, { revalidate: false });
      const message = cause instanceof Error ? cause.message : "Falha ao organizar as categorias.";
      setError(message);
      toast.error(message);
    } finally {
      setReordering(false);
    }
  }

  function moveCategory(categoryId: string, offset: number) {
    const from = items.findIndex((item) => item.id === categoryId);
    const to = from + offset;
    if (from < 0 || to < 0 || to >= items.length) return;
    const ordered = [...items];
    const [moved] = ordered.splice(from, 1);
    ordered.splice(to, 0, moved);
    void saveOrder(ordered);
  }

  function handleDragEnd(event: DragEndEvent) {
    if (search.trim() || reordering || !event.over || event.active.id === event.over.id) return;
    const from = items.findIndex((item) => item.id === event.active.id);
    const to = items.findIndex((item) => item.id === event.over?.id);
    if (from >= 0 && to >= 0) void saveOrder(arrayMove(items, from, to));
  }

  async function removeCategory() {
    if (!pending) return;
    setDeleting(true);
    setError("");
    try {
      const response = await fetch(`/api/admin/sale-categories/${pending.id}`, {
        method: "DELETE",
      });
      if (!response.ok) {
        const data = (await response.json().catch(() => null)) as {
          message?: string | string[];
        } | null;
        throw new Error(
          Array.isArray(data?.message)
            ? data.message.join(" ")
            : (data?.message ?? "Não foi possível excluir a categoria."),
        );
      }
      toast.success(`Categoria “${pending.name}” excluída.`);
      setDeleteDialogOpen(false);
      await mutate();
      router.refresh();
    } catch (cause) {
      const message = cause instanceof Error ? cause.message : "Falha ao excluir a categoria.";
      setError(message);
      toast.error(message);
    } finally {
      setDeleting(false);
    }
  }

  function confirmDelete(category: Category) {
    setPending(category);
    setDeleteDialogOpen(true);
  }

  return (
    <section className="space-y-5">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">
            Categorias de vendas
          </h1>
          <p className="mt-1 text-sm text-gray-500">Organize as vendas por categoria.</p>
        </div>
        <div className="flex gap-2">
          <Link
            href="/dashboard/sales"
            className="rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-900 dark:border-gray-700 dark:text-white"
          >
            Vendas
          </Link>
          <Link
            href="/dashboard/sales/categories/new"
            className="bg-brand-500 rounded-lg px-4 py-2.5 text-sm font-medium text-white"
          >
            Nova categoria
          </Link>
        </div>
      </header>
      {(error || loadError) && (
        <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
          {error || loadError.message}
        </p>
      )}
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/3">
        <div className="flex flex-col gap-4 border-b border-gray-200 px-5 py-4 sm:flex-row sm:items-center sm:justify-between dark:border-gray-800">
          <label className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300">
            Exibir
            <Select
              value={pageSize}
              onValueChange={(value) => {
                if (value) {
                  setPageSize(Number(value));
                  setPage(1);
                }
              }}
              items={[10, 25, 50, 100].map((size) => ({ value: size, label: size }))}
            >
              <SelectTrigger size="sm" aria-label="Itens por página" className="w-20">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {[10, 25, 50, 100].map((size) => (
                  <SelectItem key={size} value={size}>{size}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            itens
          </label>
          <label className="flex h-10 w-full items-center gap-2 rounded-lg border border-gray-300 bg-white px-3 sm:max-w-72 dark:border-gray-700 dark:bg-gray-900">
            <SearchIcon className="size-4 shrink-0 text-gray-400" />
            <input
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setPage(1);
              }}
              placeholder="Pesquisar..."
              aria-label="Pesquisar categorias de vendas"
              className="list-search-input min-w-0 flex-1 border-0 bg-transparent p-0 text-sm ring-0 outline-none placeholder:text-gray-400 focus:border-0 focus:ring-0 focus:outline-none"
            />
          </label>
        </div>
        {loading ? (
          <FullPageLoader />
        ) : filtered.length === 0 ? (
          <p className="p-8 text-center text-sm text-gray-500">
            {items.length ? "Nenhuma categoria encontrada." : "Nenhuma categoria cadastrada."}
          </p>
        ) : (
          <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[850px] text-left text-sm">
              <thead className="bg-gray-50 text-xs text-gray-500 dark:bg-gray-900">
                <tr>
                  <th className="w-24 px-3 py-3 text-center font-medium">Ordem</th>
                  <th className="w-20 px-3 py-3 font-medium">Imagem</th>
                  <th className="px-5 py-3 font-medium">Nome</th>
                  <th className="px-5 py-3 font-medium">Slug</th>
                  <th className="px-5 py-3 font-medium">Criada em</th>
                  <th className="px-5 py-3 text-center font-medium">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
              <SortableContext items={visibleItems.map((item) => item.id)} strategy={verticalListSortingStrategy}>
                  {visibleItems.map((item) => <SortableCategoryRow
                    key={item.id}
                    item={item}
                    index={items.findIndex((category) => category.id === item.id)}
                    count={items.length}
                    disabled={Boolean(search.trim()) || reordering}
                    onMove={moveCategory}
                    onEdit={(id) => { startNavigationLoader(); router.push(`/dashboard/sales/categories/${id}`); }}
                    onDelete={confirmDelete}
                  />)}
                </SortableContext>
              </tbody>
              </table>
            </div>
          </DndContext>
        )}
        {!loading && filtered.length > 0 && (
          <footer className="flex flex-col gap-3 border-t border-gray-200 px-5 py-4 sm:flex-row sm:items-center sm:justify-between dark:border-gray-800">
            <p className="text-sm text-gray-500">
              Exibindo {startIndex + 1} a {Math.min(startIndex + pageSize, filtered.length)} de {filtered.length} categorias
            </p>
            <nav aria-label="Paginação de categorias" className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setPage((value) => Math.max(1, value - 1))}
                disabled={currentPage === 1}
                aria-label="Página anterior"
                className="rounded-lg border border-gray-300 p-2 text-gray-600 disabled:opacity-40 dark:border-gray-700 dark:text-gray-300"
              >
                <ChevronLeftIcon className="size-4" />
              </button>
              <PaginationPageNumbers currentPage={currentPage} pageCount={pageCount} onPageChange={setPage} />
              <button
                type="button"
                onClick={() => setPage((value) => Math.min(pageCount, value + 1))}
                disabled={currentPage === pageCount}
                aria-label="Próxima página"
                className="rounded-lg border border-gray-300 p-2 text-gray-600 disabled:opacity-40 dark:border-gray-700 dark:text-gray-300"
              >
                <ChevronRightIcon className="size-4" />
              </button>
            </nav>
          </footer>
        )}
      </div>
      <Dialog
        open={deleteDialogOpen}
        onOpenChange={(open) => {
          if (!open && !deleting) setDeleteDialogOpen(false);
        }}
        onOpenChangeComplete={(open) => {
          if (!open) setPending(null);
        }}
      >
        <DialogContent
          className="delete-confirmation-dialog"
          showCloseButton={false}
          role="alertdialog"
          aria-describedby="delete-sale-category-description"
        >
          <DialogHeader>
            <DialogTitle>Excluir categoria permanentemente?</DialogTitle>
            <DialogDescription id="delete-sale-category-description">
              {pending && (
                <>
                  A categoria <strong>{pending.name}</strong> será removida. Se houver vendas
                  associadas, a API impedirá a exclusão e mostrará o motivo.
                </>
              )}
            </DialogDescription>
          </DialogHeader>
          <div className="flex justify-end gap-3 pt-2">
            <Button
              type="button"
              variant="outline"
              className="form-cancel-button"
              disabled={deleting}
              onClick={() => setDeleteDialogOpen(false)}
            >
              Cancelar
            </Button>
            <Button
              type="button"
              variant="destructive"
              disabled={deleting || !pending}
              onClick={() => void removeCategory()}
            >
              {deleting ? "Excluindo…" : "Excluir permanentemente"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </section>
  );
}

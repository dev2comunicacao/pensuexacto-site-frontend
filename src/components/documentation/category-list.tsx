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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Link, useRouter } from "@/i18n/navigation";
import { startNavigationLoader } from "@/lib/navigation-loader";
import { ChevronDownIcon, ChevronLeftIcon, ChevronRightIcon, ChevronUpIcon, PencilIcon, SearchIcon, TrashBinIcon } from "@/icons";
import { createColumnHelper, tableFeatures, useTable } from "@tanstack/react-table";
import { DndContext, KeyboardSensor, PointerSensor, closestCenter, useSensor, useSensors, type DragEndEvent } from "@dnd-kit/core";
import { SortableContext, arrayMove, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import useSWR from "swr";
import { adminJsonFetcher } from "@/lib/admin-fetcher";

type Category = { id: string; name: string; slug: string; sortOrder: number; createdAt: string };
const features = tableFeatures({});
const column = createColumnHelper<typeof features, Category>();
const columns = column.columns([
  column.accessor("name", { id: "name" }),
  column.accessor("slug", { id: "slug" }),
  column.accessor("createdAt", { id: "createdAt" }),
]);

function SortableDocumentationCategoryRow({ category, index, count, disabled, onMove, onEdit, onDelete }: { category: Category; index: number; count: number; disabled: boolean; onMove: (id: string, offset: number) => void; onEdit: (id: string) => void; onDelete: (category: Category) => void }) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({ id: category.id, disabled });
  return <tr ref={setNodeRef} style={{ transform: CSS.Transform.toString(transform), transition, opacity: isDragging ? 0.9 : 1, position: isDragging ? "relative" : undefined, zIndex: isDragging ? 1 : undefined }} className={`bg-white dark:bg-transparent ${isDragging ? "shadow-lg ring-1 ring-brand-500/30" : ""}`}>
    <td className="w-24 px-2 py-3"><div className="flex items-center justify-center gap-0.5">
      <button ref={setActivatorNodeRef} type="button" {...attributes} {...listeners} disabled={disabled} aria-label={`Arraste para reordenar ${category.name}`} title="Arraste para reorganizar" className="touch-none cursor-grab rounded px-1 text-xl leading-none text-gray-400 hover:bg-gray-100 hover:text-gray-700 active:cursor-grabbing focus-visible:ring-2 focus-visible:ring-brand-500 disabled:cursor-not-allowed disabled:opacity-40 dark:hover:bg-white/10 dark:hover:text-white">⠿</button>
      <button type="button" disabled={index === 0 || disabled} onClick={() => onMove(category.id, -1)} aria-label={`Mover ${category.name} para cima`} className="rounded p-1 text-gray-500 hover:bg-gray-100 disabled:opacity-30 dark:text-gray-400 dark:hover:bg-white/10"><ChevronUpIcon className="size-4" /></button>
      <button type="button" disabled={index === count - 1 || disabled} onClick={() => onMove(category.id, 1)} aria-label={`Mover ${category.name} para baixo`} className="rounded p-1 text-gray-500 hover:bg-gray-100 disabled:opacity-30 dark:text-gray-400 dark:hover:bg-white/10"><ChevronDownIcon className="size-4" /></button>
    </div></td>
    <td className="px-5 py-4 font-medium text-gray-900 dark:text-white">{category.name}</td>
    <td className="px-5 py-4 text-gray-700 dark:text-gray-300">{category.slug}</td>
    <td className="px-5 py-4 text-gray-700 dark:text-gray-300">{new Date(category.createdAt).toLocaleDateString("pt-BR")}</td>
    <td className="px-5 py-4"><div className="flex justify-center gap-2">
      <button type="button" onClick={() => onEdit(category.id)} aria-label={`Editar ${category.name}`} className="hover:text-brand-600 rounded-md p-2 text-gray-500 hover:bg-gray-100"><PencilIcon className="size-4" /></button>
      <button type="button" onClick={() => onDelete(category)} aria-label={`Excluir ${category.name}`} className="rounded-md p-2 text-gray-500 hover:bg-red-50 hover:text-red-600"><TrashBinIcon className="size-4" /></button>
    </div></td>
  </tr>;
}

export default function CategoryList() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [reordering, setReordering] = useState(false);
  const [pageSize, setPageSize] = useState(10);
  const [page, setPage] = useState(1);
  const [pending, setPending] = useState<Category | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const { data: categories = [], error: loadError, isLoading: loading, mutate } = useSWR<Category[]>("/api/admin/documentation-categories", adminJsonFetcher);

  const filtered = useMemo(() => {
    const query = search.trim().toLocaleLowerCase();
    return query
      ? categories.filter((category) =>
          `${category.name} ${category.slug}`.toLocaleLowerCase().includes(query),
        )
      : categories;
  }, [categories, search]);
  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
  const currentPage = Math.min(page, pageCount);
  const startIndex = (currentPage - 1) * pageSize;
  const table = useTable({
    features,
    data: filtered.slice(startIndex, startIndex + pageSize),
    columns,
    getRowId: (category: Category) => category.id,
  });
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  async function saveOrder(ordered: Category[]) {
    if (search.trim() || reordering) return;
    const previous = categories;
    await mutate(ordered, { revalidate: false });
    setReordering(true);
    setError("");
    try {
      const response = await fetch("/api/admin/documentation-categories/reorder", {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ ids: ordered.map((category) => category.id) }),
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

  function handleDragEnd(event: DragEndEvent) {
    if (search.trim() || reordering || !event.over || event.active.id === event.over.id) return;
    const from = categories.findIndex((category) => category.id === event.active.id);
    const to = categories.findIndex((category) => category.id === event.over?.id);
    if (from >= 0 && to >= 0) void saveOrder(arrayMove(categories, from, to));
  }

  function moveCategory(id: string, offset: number) {
    if (search.trim() || reordering) return;
    const from = categories.findIndex((category) => category.id === id);
    const to = from + offset;
    if (from < 0 || to < 0 || to >= categories.length) return;
    void saveOrder(arrayMove(categories, from, to));
  }

  async function removeCategory() {
    if (!pending) return;
    setDeleting(true);
    setError("");
    try {
      const response = await fetch(`/api/admin/documentation-categories/${pending.id}`, {
        method: "DELETE",
      });
      if (!response.ok) {
        const body = (await response.json().catch(() => null)) as {
          message?: string | string[];
        } | null;
        throw new Error(
          Array.isArray(body?.message)
            ? body.message.join(" ")
            : (body?.message ?? "Não foi possível excluir a categoria."),
        );
      }
      toast.success(`Categoria “${pending.name}” excluída.`);
      setDeleteDialogOpen(false);
      await mutate();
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
          <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">Categorias</h1>
          <p className="mt-1 text-sm text-gray-500">Organize os documentos por categoria.</p>
        </div>
        <div className="flex gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => router.push("/dashboard/documentation")}
          >
            Documentação
          </Button>
          <Link
            href="/dashboard/documentation/categories/new"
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
              <SelectTrigger size="sm" aria-label="Categorias por página" className="w-20">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {[10, 25, 50, 100].map((size) => (
                  <SelectItem key={size} value={size}>
                    {size}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            itens
          </label>
          {(search.trim() || reordering) && (
            <p role="status" className="text-xs text-gray-500">
              {search.trim() ? "Limpe a busca para reorganizar as categorias." : "Salvando ordem…"}
            </p>
          )}
          <label className="flex h-10 w-full items-center gap-2 rounded-lg border border-gray-300 bg-white px-3 sm:max-w-72 dark:border-gray-700 dark:bg-gray-900">
            <SearchIcon className="size-4 shrink-0 text-gray-400" />
            <input
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setPage(1);
              }}
              placeholder="Pesquisar..."
              aria-label="Pesquisar categorias"
              className="list-search-input min-w-0 flex-1 border-0 bg-transparent p-0 text-sm ring-0 outline-none placeholder:text-gray-400 focus:border-0 focus:ring-0 focus:outline-none"
            />
          </label>
        </div>
        {loading ? (
          <FullPageLoader />
        ) : table.getRowModel().rows.length === 0 ? (
          <p className="p-8 text-center text-sm text-gray-500">Nenhuma categoria encontrada.</p>
        ) : (
          <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[700px] text-left text-sm">
              <thead className="bg-gray-50 text-xs text-gray-500 dark:bg-gray-900">
                <tr>
                  <th className="w-24 px-2 py-3 text-center font-medium">Ordem</th>
                  <th className="px-5 py-3 font-medium">Nome</th>
                  <th className="px-5 py-3 font-medium">Slug</th>
                  <th className="px-5 py-3 font-medium">Criada em</th>
                  <th className="px-5 py-3 text-center font-medium">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                <SortableContext items={table.getRowModel().rows.map(({ original: category }) => category.id)} strategy={verticalListSortingStrategy}>
                  {table.getRowModel().rows.map(({ original: category }) => <SortableDocumentationCategoryRow
                    key={category.id}
                    category={category}
                    index={categories.findIndex((item) => item.id === category.id)}
                    count={categories.length}
                    disabled={Boolean(search.trim()) || reordering}
                    onMove={moveCategory}
                    onEdit={(id) => { startNavigationLoader(); router.push(`/dashboard/documentation/categories/${id}`); }}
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
              Exibindo {startIndex + 1} a {Math.min(startIndex + pageSize, filtered.length)} de{" "}
              {filtered.length} categorias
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
          aria-describedby="delete-category-description"
        >
          <DialogHeader>
            <DialogTitle>Excluir categoria permanentemente?</DialogTitle>
            <DialogDescription id="delete-category-description">
              {pending && (
                <>
                  A categoria <strong>{pending.name}</strong> será removida. Se houver documentos
                  associados, a API impedirá a exclusão e exibirá o motivo.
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

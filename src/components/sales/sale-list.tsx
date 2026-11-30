"use client";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import FullPageLoader from "@/components/common/full-page-loader";
import { PaginationPageNumbers } from "@/components/common/pagination-page-numbers";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Link, useRouter } from "@/i18n/navigation";
import { startNavigationLoader } from "@/lib/navigation-loader";
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  ChevronUpIcon,
  ChevronDownIcon,
  PencilIcon,
  PlusIcon,
  SearchIcon,
  TrashBinIcon,
  XIcon,
} from "@/icons";
import { createColumnHelper, tableFeatures, useTable } from "@tanstack/react-table";
import { DndContext, KeyboardSensor, PointerSensor, closestCenter, useSensor, useSensors, type DragEndEvent } from "@dnd-kit/core";
import { SortableContext, arrayMove, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import useSWR from "swr";
import { adminJsonFetcher } from "@/lib/admin-fetcher";

type Sale = {
  id: string;
  title: string;
  slug: string;
  imageUrl: string;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
  category: { id: string; name: string; slug: string };
};
type SaleCategory = { id: string; name: string; slug: string };

const features = tableFeatures({});
const column = createColumnHelper<typeof features, Sale>();
const columns = column.columns([
  column.accessor("imageUrl", { id: "imageUrl" }),
  column.accessor("title", { id: "title" }),
  column.accessor("category", { id: "category" }),
  column.accessor("slug", { id: "slug" }),
  column.accessor("createdAt", { id: "createdAt" }),
]);

function SortableSaleRow({ sale, index, count, disabled, onMove, onEdit, onDelete }: { sale: Sale; index: number; count: number; disabled: boolean; onMove: (id: string, offset: number) => void; onEdit: (id: string) => void; onDelete: (sale: Sale) => void }) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({ id: sale.id, disabled });
  return <tr ref={setNodeRef} style={{ transform: CSS.Transform.toString(transform), transition, opacity: isDragging ? 0.9 : 1, position: isDragging ? "relative" : undefined, zIndex: isDragging ? 1 : undefined }} className={`bg-white dark:bg-transparent ${isDragging ? "shadow-lg ring-1 ring-brand-500/30" : ""}`}>
    <td className="w-24 px-2 py-3"><div className="flex items-center justify-center gap-0.5">
      <button ref={setActivatorNodeRef} type="button" {...attributes} {...listeners} disabled={disabled} aria-label={`Arraste para reordenar ${sale.title}`} title="Arraste para reorganizar" className="touch-none cursor-grab rounded px-1 text-xl leading-none text-gray-400 hover:bg-gray-100 hover:text-gray-700 active:cursor-grabbing focus-visible:ring-2 focus-visible:ring-brand-500 disabled:cursor-not-allowed disabled:opacity-40 dark:hover:bg-white/10 dark:hover:text-white">⠿</button>
      <button type="button" disabled={index === 0 || disabled} onClick={() => onMove(sale.id, -1)} aria-label={`Mover ${sale.title} para cima`} className="rounded p-1 text-gray-500 hover:bg-gray-100 disabled:opacity-30 dark:text-gray-400 dark:hover:bg-white/10"><ChevronUpIcon className="size-4" /></button>
      <button type="button" disabled={index === count - 1 || disabled} onClick={() => onMove(sale.id, 1)} aria-label={`Mover ${sale.title} para baixo`} className="rounded p-1 text-gray-500 hover:bg-gray-100 disabled:opacity-30 dark:text-gray-400 dark:hover:bg-white/10"><ChevronDownIcon className="size-4" /></button>
    </div></td>
   <td className="px-5 py-3"><img src={`/api/admin${sale.imageUrl}?v=${encodeURIComponent(sale.updatedAt)}`} alt={`Imagem de ${sale.title}`} width={72} height={48} className="h-12 w-[72px] rounded-lg object-cover" /></td>
    <td className="px-5 py-4 font-medium text-gray-900 dark:text-white">{sale.title}</td>
    <td className="px-5 py-4 text-gray-700 dark:text-gray-300">{sale.category.name}</td>
    <td className="px-5 py-4 text-gray-700 dark:text-gray-300">{sale.slug}</td>
    <td className="px-5 py-4 text-gray-700 dark:text-gray-300">{new Date(sale.createdAt).toLocaleDateString("pt-BR")}</td>
    <td className="px-5 py-4"><div className="flex justify-center gap-2">
      <button type="button" onClick={() => onEdit(sale.id)} aria-label={`Editar ${sale.title}`} className="hover:text-brand-600 rounded-md p-2 text-gray-500 hover:bg-gray-100"><PencilIcon className="size-4" /></button>
      <button type="button" onClick={() => onDelete(sale)} aria-label={`Excluir ${sale.title}`} className="rounded-md p-2 text-gray-500 hover:bg-red-50 hover:text-red-600"><TrashBinIcon className="size-4" /></button>
    </div></td>
  </tr>;
}

export default function SaleList() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [reordering, setReordering] = useState(false);
  const [selectedCategoryIds, setSelectedCategoryIds] = useState<string[]>([]);
  const [categorySearch, setCategorySearch] = useState("");
  const [pageSize, setPageSize] = useState(10);
  const [page, setPage] = useState(1);
  const [pending, setPending] = useState<Sale | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const { data: items = [], error: salesLoadError, isLoading: salesLoading, mutate: mutateSales } = useSWR<Sale[]>("/api/admin/sales", adminJsonFetcher);
  const { data: categories = [], error: categoriesLoadError, isLoading: categoriesLoading } = useSWR<SaleCategory[]>("/api/admin/sale-categories", adminJsonFetcher);
  const loading = salesLoading || categoriesLoading;
  const loadError = salesLoadError || categoriesLoadError;

  const filtered = useMemo(() => {
    const query = search.trim().toLocaleLowerCase();
    const selected = new Set(selectedCategoryIds);
    return items.filter((item) => {
      const matchesSearch =
        !query ||
        `${item.title} ${item.slug} ${item.category.name} ${item.category.slug}`
          .toLocaleLowerCase()
          .includes(query);
      const matchesCategory = selected.size === 0 || selected.has(item.category.id);
      return matchesSearch && matchesCategory;
    });
  }, [items, search, selectedCategoryIds]);
  const visibleCategories = useMemo(() => {
    const query = categorySearch.trim().toLocaleLowerCase();
    return query
      ? categories.filter((category) => category.name.toLocaleLowerCase().includes(query))
      : categories;
  }, [categories, categorySearch]);
  const categoryCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const item of items) counts.set(item.category.id, (counts.get(item.category.id) ?? 0) + 1);
    return counts;
  }, [items]);
  const selectedCategories = categories.filter((category) =>
    selectedCategoryIds.includes(category.id),
  );
  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
  const currentPage = Math.min(page, pageCount);
  const startIndex = (currentPage - 1) * pageSize;
  const visibleItems = filtered.slice(startIndex, startIndex + pageSize);
  const table = useTable({
    features,
    data: visibleItems,
    columns,
    getRowId: (item: Sale) => item.id,
  });
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  async function saveOrder(ordered: Sale[]) {
    if (search.trim() || selectedCategoryIds.length > 0 || reordering) return;
    const previous = items;
    await mutateSales(ordered, { revalidate: false });
    setReordering(true);
    setError("");
    try {
      const response = await fetch("/api/admin/sales/reorder", {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ ids: ordered.map((sale) => sale.id) }),
      });
      if (!response.ok) {
        const data = (await response.json().catch(() => null)) as { message?: string | string[] } | null;
        throw new Error(Array.isArray(data?.message) ? data.message.join(" ") : data?.message ?? "Não foi possível salvar a ordem das vendas.");
      }
      await mutateSales((await response.json()) as Sale[], { revalidate: false });
      toast.success("Ordem das vendas atualizada.");
    } catch (cause) {
      await mutateSales(previous, { revalidate: false });
      const message = cause instanceof Error ? cause.message : "Falha ao organizar as vendas.";
      setError(message);
      toast.error(message);
    } finally {
      setReordering(false);
    }
  }

  function handleDragEnd(event: DragEndEvent) {
    if (search.trim() || selectedCategoryIds.length > 0 || reordering || !event.over || event.active.id === event.over.id) return;
    const from = items.findIndex((sale) => sale.id === event.active.id);
    const to = items.findIndex((sale) => sale.id === event.over?.id);
    if (from >= 0 && to >= 0) void saveOrder(arrayMove(items, from, to));
  }

  function moveSale(id: string, offset: number) {
    if (search.trim() || selectedCategoryIds.length > 0 || reordering) return;
    const from = items.findIndex((sale) => sale.id === id);
    const to = from + offset;
    if (from < 0 || to < 0 || to >= items.length) return;
    void saveOrder(arrayMove(items, from, to));
  }

  async function removeSale() {
    if (!pending) return;
    setDeleting(true);
    setError("");
    try {
      const response = await fetch(`/api/admin/sales/${pending.id}`, { method: "DELETE" });
      if (!response.ok) {
        const body = (await response.json().catch(() => null)) as {
          message?: string | string[];
        } | null;
        const message = Array.isArray(body?.message) ? body.message.join(" ") : body?.message;
        throw new Error(message ?? "Não foi possível excluir a venda.");
      }
      toast.success(`Venda “${pending.title}” excluída.`);
      setDeleteDialogOpen(false);
      await mutateSales();
      router.refresh();
    } catch (cause) {
      const message = cause instanceof Error ? cause.message : "Falha ao excluir a venda.";
      setError(message);
      toast.error(message);
    } finally {
      setDeleting(false);
    }
  }

  function confirmDelete(sale: Sale) {
    setPending(sale);
    setDeleteDialogOpen(true);
  }

  return (
    <section className="space-y-5">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">Vendas</h1>
          <p className="mt-1 text-sm text-gray-500">Gerencie as vendas cadastradas.</p>
        </div>
        <div className="flex gap-2">
          <Link
            href="/dashboard/sales/categories"
            className="rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-900 dark:border-gray-700 dark:text-white"
          >
            Categorias
          </Link>
          <Link
            href="/dashboard/sales/new"
            className="bg-brand-500 rounded-lg px-4 py-2.5 text-sm font-medium text-white"
          >
            Nova venda
          </Link>
        </div>
      </header>
      {(error || loadError) && (
        <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
          {error || loadError.message}
        </p>
      )}
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/3">
        <div className="flex flex-col gap-3 border-b border-gray-200 px-5 py-4 sm:flex-row sm:items-center dark:border-gray-800">
          <label className="flex shrink-0 items-center gap-2 text-sm text-gray-600 dark:text-gray-300">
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
              <SelectTrigger size="sm" aria-label="Vendas por página" className="w-20">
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
          {(search.trim() || selectedCategoryIds.length > 0 || reordering) && (
            <p role="status" className="text-xs text-gray-500">
              {search.trim() || selectedCategoryIds.length > 0 ? "Limpe os filtros para reordenar as vendas." : "Salvando ordem…"}
            </p>
          )}
          <div className="flex min-w-0 flex-wrap items-center gap-2 sm:ms-auto">
            <label className="flex h-10 w-full items-center gap-2 rounded-lg border border-gray-300 bg-white px-3 sm:w-72 sm:flex-none dark:border-gray-700 dark:bg-gray-900">
              <SearchIcon className="size-4 shrink-0 text-gray-400" />
              <input
                value={search}
                onChange={(event) => {
                  setSearch(event.target.value);
                  setPage(1);
                }}
                placeholder="Filtrar vendas..."
                aria-label="Pesquisar vendas"
                className="list-search-input min-w-0 flex-1 border-0 bg-transparent p-0 text-sm ring-0 outline-none placeholder:text-gray-400 focus:border-0 focus:ring-0 focus:outline-none"
              />
            </label>
            <Popover>
              <PopoverTrigger className="focus-visible:outline-brand-500 flex min-h-10 max-w-full items-center gap-2 rounded-lg border border-dashed border-gray-300 bg-white px-3 text-sm font-medium text-gray-700 hover:bg-gray-50 focus-visible:outline-2 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-200 dark:hover:bg-gray-800">
                <span className="grid size-4 shrink-0 place-items-center rounded-full border border-current">
                  <PlusIcon className="size-3" />
                </span>
                <span>Categorias</span>
                {selectedCategories.length > 0 && (
                  <span className="flex min-w-0 items-center gap-1">
                    {selectedCategories.slice(0, 2).map((category) => (
                      <span
                        key={category.id}
                        className="max-w-28 truncate rounded bg-gray-100 px-1.5 py-0.5 text-xs text-gray-700 dark:bg-gray-800 dark:text-gray-200"
                      >
                        {category.name}
                      </span>
                    ))}
                    {selectedCategories.length > 2 && (
                      <span className="rounded bg-gray-100 px-1.5 py-0.5 text-xs dark:bg-gray-800">
                        +{selectedCategories.length - 2}
                      </span>
                    )}
                  </span>
                )}
              </PopoverTrigger>
              <PopoverContent
                align="end"
                className="w-[320px] max-w-[calc(100vw-2rem)] overflow-hidden rounded-xl border border-gray-200 bg-white p-0 dark:border-gray-800 dark:bg-gray-900"
              >
                <label className="flex h-11 items-center gap-2 border-b border-gray-200 px-3 dark:border-gray-800">
                  <SearchIcon className="size-4 shrink-0 text-gray-400" />
                  <input
                    value={categorySearch}
                    onChange={(event) => setCategorySearch(event.target.value)}
                    placeholder="Buscar categoria..."
                    aria-label="Buscar categorias"
                    className="list-search-input min-w-0 flex-1 border-0 bg-transparent p-0 text-sm ring-0 outline-none placeholder:text-gray-500 focus:ring-0"
                  />
                </label>
                <div
                  className="max-h-72 overflow-y-auto p-1.5"
                  role="group"
                  aria-label="Categorias para filtrar"
                >
                  {visibleCategories.length === 0 ? (
                    <p className="px-3 py-5 text-center text-sm text-gray-500">
                      Nenhuma categoria encontrada.
                    </p>
                  ) : (
                    visibleCategories.map((category) => {
                      const checked = selectedCategoryIds.includes(category.id);
                      return (
                        <label
                          key={category.id}
                          className="flex min-h-9 cursor-pointer items-center gap-2 rounded-md px-2.5 text-sm text-gray-800 hover:bg-gray-50 dark:text-gray-200 dark:hover:bg-white/5"
                        >
                          <Checkbox
                            checked={checked}
                            onCheckedChange={(value) => {
                              setSelectedCategoryIds((current) =>
                                value
                                  ? [...current, category.id]
                                  : current.filter((id) => id !== category.id),
                              );
                              setPage(1);
                            }}
                            aria-label={`Filtrar por ${category.name}`}
                          />
                          <span className="min-w-0 flex-1 truncate">{category.name}</span>
                          <span className="text-xs text-gray-500 tabular-nums">
                            {categoryCounts.get(category.id) ?? 0}
                          </span>
                        </label>
                      );
                    })
                  )}
                </div>
                <div className="border-t border-gray-200 p-2 dark:border-gray-800">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedCategoryIds([]);
                      setCategorySearch("");
                      setPage(1);
                    }}
                    className="w-full rounded-md px-3 py-2 text-center text-sm font-medium text-gray-700 hover:bg-gray-50 dark:text-gray-200 dark:hover:bg-white/5"
                  >
                    Limpar filtros
                  </button>
                </div>
              </PopoverContent>
            </Popover>
            {(search || selectedCategoryIds.length > 0) && (
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setSelectedCategoryIds([]);
                  setCategorySearch("");
                  setPage(1);
                }}
                className="inline-flex h-10 items-center gap-1.5 rounded-lg px-2 text-sm font-medium text-gray-700 hover:bg-gray-100 dark:text-gray-200 dark:hover:bg-white/5"
              >
                Limpar
                <XIcon className="size-4" />
              </button>
            )}
          </div>
        </div>
        {loading ? (
          <FullPageLoader />
        ) : table.getRowModel().rows.length === 0 ? (
          <p className="p-8 text-center text-sm text-gray-500">
            {items.length ? "Nenhuma venda encontrada." : "Nenhuma venda cadastrada."}
          </p>
        ) : (
          <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[860px] text-left text-sm">
              <thead className="bg-gray-50 text-xs text-gray-500 dark:bg-gray-900">
                <tr>
                  <th className="w-24 px-2 py-3 text-center font-medium">Ordem</th>
                  <th className="px-5 py-3 font-medium">Imagem</th>
                  <th className="px-5 py-3 font-medium">Título</th>
                  <th className="px-5 py-3 font-medium">Categoria</th>
                  <th className="px-5 py-3 font-medium">Slug</th>
                  <th className="px-5 py-3 font-medium">Criada em</th>
                  <th className="px-5 py-3 text-center font-medium">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                <SortableContext items={visibleItems.map((item) => item.id)} strategy={verticalListSortingStrategy}>
                  {visibleItems.map((item) => <SortableSaleRow
                    key={item.id}
                    sale={item}
                    index={items.findIndex((sale) => sale.id === item.id)}
                    count={items.length}
                    disabled={Boolean(search.trim()) || selectedCategoryIds.length > 0 || reordering}
                    onMove={moveSale}
                    onEdit={(id) => { startNavigationLoader(); router.push(`/dashboard/sales/${id}`); }}
                    onDelete={confirmDelete}
                  />)}
                </SortableContext>
              </tbody>
            </table>
          </div>
          </DndContext>
        )}
        {!loading && (
          <footer className="flex flex-col gap-3 border-t border-gray-200 px-5 py-4 sm:flex-row sm:items-center sm:justify-between dark:border-gray-800">
            <p className="text-sm text-gray-500">
              {filtered.length > 0
                ? `Exibindo ${startIndex + 1} a ${Math.min(startIndex + pageSize, filtered.length)} de ${filtered.length} vendas`
                : "Nenhuma venda para exibir"}
            </p>
            {filtered.length > 0 && (
              <nav aria-label="Paginação de vendas" className="flex items-center gap-1">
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
            )}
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
          aria-describedby="delete-sale-description"
        >
          <DialogHeader>
            <DialogTitle>Excluir venda permanentemente?</DialogTitle>
            <DialogDescription id="delete-sale-description">
              {pending && (
                <>
                  A venda <strong>{pending.title}</strong> e sua imagem serão removidas
                  permanentemente. Esta ação não pode ser desfeita.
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
              onClick={() => void removeSale()}
            >
              {deleting ? "Excluindo…" : "Excluir permanentemente"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </section>
  );
}

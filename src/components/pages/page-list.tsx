"use client";

import FullPageLoader from "@/components/common/full-page-loader";
import { PaginationPageNumbers } from "@/components/common/pagination-page-numbers";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Link, useRouter } from "@/i18n/navigation";
import { adminJsonFetcher } from "@/lib/admin-fetcher";
import { startNavigationLoader } from "@/lib/navigation-loader";
import {
  ChevronDownIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  ChevronUpIcon,
  PencilIcon,
  SearchIcon,
  TrashBinIcon,
} from "@/icons";
import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  arrayMove,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { useMemo, useState } from "react";
import useSWR from "swr";
import { toast } from "sonner";

type Page = {
  id: string;
  title: string;
  slug: string;
  subtitle: string | null;
  image: string | null;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
};

function SortableRow({
  page,
  index,
  count,
  disabled,
  edit,
  remove,
  move,
}: {
  page: Page;
  index: number;
  count: number;
  disabled: boolean;
  edit: (id: string) => void;
  remove: (page: Page) => void;
  move: (id: string, offset: number) => void;
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: page.id, disabled });
  return (
    <tr
      ref={setNodeRef}
      style={{
       transform: CSS.Transform.toString(transform),
       transition,
        opacity: isDragging ? 0.9 : 1,
        position: isDragging ? "relative" : undefined,
        zIndex: isDragging ? 1 : undefined,
      }}
      className={`bg-white dark:bg-transparent ${isDragging ? "shadow-lg ring-1 ring-brand-500/30" : ""}`}
    >
      <td className="w-24 px-2 py-3">
        <div className="flex items-center justify-center gap-0.5">
          <button
            ref={setActivatorNodeRef}
            type="button"
            {...attributes}
            {...listeners}
            disabled={disabled}
            aria-label={`Arraste para reordenar ${page.title}`}
            title="Arraste para reorganizar"
            className="touch-none cursor-grab rounded px-1 text-xl leading-none text-gray-400 hover:bg-gray-100 hover:text-gray-700 active:cursor-grabbing focus-visible:ring-2 focus-visible:ring-brand-500 disabled:cursor-not-allowed disabled:opacity-40 dark:hover:bg-white/10 dark:hover:text-white"
          >
            ⠿
          </button>
          <button
            type="button"
            disabled={index === 0 || disabled}
            onClick={() => move(page.id, -1)}
            aria-label={`Mover ${page.title} para cima`}
            className="rounded p-1 text-gray-500 hover:bg-gray-100 disabled:opacity-30 dark:text-gray-400 dark:hover:bg-white/10"
          >
            <ChevronUpIcon className="size-4" />
          </button>
          <button
            type="button"
            disabled={index === count - 1 || disabled}
            onClick={() => move(page.id, 1)}
            aria-label={`Mover ${page.title} para baixo`}
            className="rounded p-1 text-gray-500 hover:bg-gray-100 disabled:opacity-30 dark:text-gray-400 dark:hover:bg-white/10"
          >
            <ChevronDownIcon className="size-4" />
          </button>
        </div>
      </td>
      <td className="px-5 py-4 font-medium text-gray-900 dark:text-white">{page.title}</td>
      <td className="px-5 py-4 text-gray-700 dark:text-gray-300">{page.slug}</td>
      <td className="px-5 py-4 text-gray-700 dark:text-gray-300">
        {new Date(page.createdAt).toLocaleDateString("pt-BR")}
      </td>
      <td className="px-5 py-4">
        <div className="flex justify-center gap-2">
          <button
            type="button"
            onClick={() => edit(page.id)}
            aria-label={`Editar ${page.title}`}
            className="rounded-md p-2 text-gray-500 hover:bg-gray-100"
          >
            <PencilIcon className="size-4" />
          </button>
          <button
            type="button"
            onClick={() => remove(page)}
            aria-label={`Excluir ${page.title}`}
            className="rounded-md p-2 text-gray-500 hover:bg-red-50 hover:text-red-600"
          >
            <TrashBinIcon className="size-4" />
          </button>
        </div>
      </td>
    </tr>
  );
}

export default function PageList() {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [pageSize, setPageSize] = useState(10);
  const [page, setPage] = useState(1);
  const [error, setError] = useState("");
  const [savingOrder, setSavingOrder] = useState(false);
  const [pending, setPending] = useState<Page | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [dialog, setDialog] = useState(false);
  const {
    data: pages = [],
    error: loadError,
    isLoading,
    mutate,
  } = useSWR<Page[]>("/api/admin/pages", adminJsonFetcher);
  const filtered = useMemo(() => {
    const q = search.trim().toLocaleLowerCase();
    return q
      ? pages.filter((item) =>
          `${item.title} ${item.slug} ${item.subtitle ?? ""}`.toLocaleLowerCase().includes(q),
        )
      : pages;
  }, [pages, search]);
  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
  const currentPage = Math.min(page, pageCount);
  const start = (currentPage - 1) * pageSize;
  const visible = filtered.slice(start, start + pageSize);
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  async function saveOrder(items: Page[]) {
    if (search.trim() || savingOrder) return;
    const previous = pages;
    await mutate(items, { revalidate: false });
    setSavingOrder(true);
    setError("");
    try {
      const response = await fetch("/api/admin/pages/reorder", {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ ids: items.map(({ id }) => id) }),
      });
      if (!response.ok) {
        const data = (await response.json().catch(() => null)) as {
          message?: string | string[];
        } | null;
        throw new Error(
          Array.isArray(data?.message)
            ? data.message.join(" ")
            : data?.message ?? "Não foi possível salvar a ordem das páginas.",
        );
      }
      await mutate((await response.json()) as Page[], { revalidate: false });
      toast.success("Ordem das páginas atualizada.");
    } catch (cause) {
      await mutate(previous, { revalidate: false });
      const message = cause instanceof Error ? cause.message : "Falha ao organizar as páginas.";
      setError(message);
      toast.error(message);
    } finally {
      setSavingOrder(false);
    }
  }

  function dragEnd(event: DragEndEvent) {
    if (search.trim() || savingOrder || !event.over || event.active.id === event.over.id) return;
    const from = pages.findIndex(({ id }) => id === event.active.id);
    const to = pages.findIndex(({ id }) => id === event.over?.id);
    if (from >= 0 && to >= 0) void saveOrder(arrayMove(pages, from, to));
  }
  function move(id: string, offset: number) {
    const from = pages.findIndex((item) => item.id === id);
    const to = from + offset;
    if (!search.trim() && !savingOrder && from >= 0 && to >= 0 && to < pages.length)
      void saveOrder(arrayMove(pages, from, to));
  }
  async function deletePage() {
    if (!pending) return;
    setDeleting(true);
    setError("");
    try {
      const response = await fetch(`/api/admin/pages/${pending.id}`, { method: "DELETE" });
      if (!response.ok) throw new Error("Não foi possível excluir a página.");
      toast.success(`“${pending.title}” foi excluída.`);
      setDialog(false);
      await mutate();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Falha ao excluir a página.");
    } finally {
      setDeleting(false);
    }
  }

  return (
    <section className="space-y-5">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">Páginas</h1>
          <p className="mt-1 text-sm text-gray-500">Gerencie as páginas institucionais do site.</p>
        </div>
        <Link
          href="/dashboard/pages/new"
          className="bg-brand-500 rounded-lg px-4 py-2.5 text-sm font-medium text-white"
        >
          Nova página
        </Link>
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
                  <SelectItem key={size} value={size}>
                    {size}
                  </SelectItem>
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
              aria-label="Pesquisar páginas"
              className="list-search-input min-w-0 flex-1 border-0 bg-transparent p-0 text-sm text-gray-700 outline-none placeholder:text-gray-400 focus:border-0 focus:ring-0 focus:outline-none dark:text-gray-300"
            />
          </label>
        </div>
        {isLoading ? (
          <FullPageLoader />
        ) : visible.length === 0 ? (
          <p className="p-8 text-center text-sm text-gray-500">Nenhuma página encontrada.</p>
        ) : (
          <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={dragEnd}>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[700px] text-left text-sm">
                <thead className="bg-gray-50 text-xs text-gray-500 dark:bg-gray-900">
                  <tr>
                    <th className="w-24 px-2 py-3 text-center font-medium">Ordem</th>
                    <th className="px-5 py-3 font-medium">Título</th>
                    <th className="px-5 py-3 font-medium">Slug</th>
                    <th className="px-5 py-3 font-medium">Criada em</th>
                    <th className="px-5 py-3 text-center font-medium">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                  <SortableContext
                    items={visible.map(({ id }) => id)}
                    strategy={verticalListSortingStrategy}
                  >
                    {visible.map((item) => (
                      <SortableRow
                        key={item.id}
                        page={item}
                        index={pages.findIndex(({ id }) => id === item.id)}
                        count={pages.length}
                        disabled={Boolean(search.trim()) || savingOrder}
                        move={move}
                        edit={(id) => {
                          startNavigationLoader();
                          router.push(`/dashboard/pages/${id}`);
                        }}
                        remove={(value) => {
                          setPending(value);
                          setDialog(true);
                        }}
                      />
                    ))}
                  </SortableContext>
                </tbody>
              </table>
            </div>
          </DndContext>
        )}
        {!isLoading && filtered.length > 0 && (
          <footer className="flex flex-col gap-3 border-t border-gray-200 px-5 py-4 sm:flex-row sm:items-center sm:justify-between dark:border-gray-800">
            <p className="text-sm text-gray-500">
              Exibindo {start + 1} a {Math.min(start + pageSize, filtered.length)} de{" "}
              {filtered.length} páginas
            </p>
            <nav aria-label="Paginação de páginas" className="flex items-center gap-1">
              <button
                type="button"
                aria-label="Página anterior"
                disabled={currentPage === 1}
                onClick={() => setPage((value) => Math.max(1, value - 1))}
                className="rounded-lg border border-gray-300 p-2 disabled:opacity-40"
              >
                <ChevronLeftIcon className="size-4" />
              </button>
              <PaginationPageNumbers currentPage={currentPage} pageCount={pageCount} onPageChange={setPage} />
              <button
                type="button"
                aria-label="Próxima página"
                disabled={currentPage === pageCount}
                onClick={() => setPage((value) => Math.min(pageCount, value + 1))}
                className="rounded-lg border border-gray-300 p-2 disabled:opacity-40"
              >
                <ChevronRightIcon className="size-4" />
              </button>
            </nav>
          </footer>
        )}
      </div>
      <Dialog
        open={dialog}
        onOpenChange={(open) => {
          if (!open && !deleting) setDialog(false);
        }}
        onOpenChangeComplete={(open) => {
          if (!open) setPending(null);
        }}
      >
        <DialogContent
          role="alertdialog"
          aria-describedby="delete-page-description"
          showCloseButton={false}
        >
          <DialogHeader>
            <DialogTitle>Excluir página permanentemente?</DialogTitle>
            <DialogDescription id="delete-page-description">
              {pending && (
                <>
                  A página <strong>{pending.title}</strong> será removida permanentemente, incluindo
                  suas FAQs e imagem. Esta ação não pode ser desfeita.
                </>
              )}
            </DialogDescription>
          </DialogHeader>
          <div className="flex justify-end gap-3 pt-2">
            <Button
              type="button"
              variant="outline"
              disabled={deleting}
              onClick={() => setDialog(false)}
            >
              Cancelar
            </Button>
            <Button
              type="button"
              variant="destructive"
              disabled={deleting || !pending}
              onClick={() => void deletePage()}
            >
              {deleting ? "Excluindo…" : "Excluir permanentemente"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </section>
  );
}

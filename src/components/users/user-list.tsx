"use client";

import { Badge } from "@/components/ui/badge";
import FullPageLoader from "@/components/common/full-page-loader";
import { PaginationPageNumbers } from "@/components/common/pagination-page-numbers";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Link, useRouter } from "@/i18n/navigation";
import { ChevronLeftIcon, ChevronRightIcon, PencilIcon, SearchIcon, TrashBinIcon } from "@/icons";
import { createColumnHelper, tableFeatures, useTable } from "@tanstack/react-table";
import { startNavigationLoader } from "@/lib/navigation-loader";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import useSWR from "swr";
import { adminJsonFetcher } from "@/lib/admin-fetcher";

type ManagedUser = {
  id: string;
  name: string;
  email: string;
  role: "ADMIN" | "EDITOR" | null;
  active: boolean;
  createdAt: string;
};

const features = tableFeatures({});
const column = createColumnHelper<typeof features, ManagedUser>();
const columns = column.columns([
  column.accessor("name", { id: "name" }),
  column.accessor("email", { id: "email" }),
  column.accessor("role", { id: "role" }),
  column.accessor("active", { id: "active" }),
  column.accessor("createdAt", { id: "createdAt" }),
]);

export default function UserList({ currentUserId }: { currentUserId: string }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [feedback, setFeedback] = useState("");
  const [search, setSearch] = useState("");
  const [pageSize, setPageSize] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [pendingDeletion, setPendingDeletion] = useState<ManagedUser | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const { data: users = [], error: loadError, isLoading: loading, mutate } = useSWR<ManagedUser[]>("/api/admin/users", adminJsonFetcher);

  const filteredUsers = useMemo(() => {
    const query = search.trim().toLocaleLowerCase();
    if (!query) return users;
    return users.filter((user) =>
      `${user.name} ${user.email} ${user.role ?? ""}`.toLocaleLowerCase().includes(query),
    );
  }, [users, search]);
  const pageCount = Math.max(1, Math.ceil(filteredUsers.length / pageSize));
  const safePage = Math.min(currentPage, pageCount);
  const startIndex = (safePage - 1) * pageSize;
  const table = useTable({
    features,
    data: filteredUsers.slice(startIndex, startIndex + pageSize),
    columns,
    getRowId: (row: ManagedUser) => row.id,
  });
  const rows = table.getRowModel().rows;

  async function setActive(user: ManagedUser) {
    setFeedback("");
    setError("");
    setUpdatingId(user.id);
    try {
      const response = await fetch(`/api/admin/users/${user.id}`, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ active: !user.active }),
      });
      if (!response.ok) throw new Error("Não foi possível alterar o status da conta.");
      setFeedback(`Conta de ${user.name} ${user.active ? "desativada" : "ativada"}.`);
      await mutate();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Falha ao alterar o status da conta.");
    } finally {
      setUpdatingId(null);
    }
  }

  async function remove(user: ManagedUser) {
    setError("");
    setDeleting(true);
    try {
      const response = await fetch(`/api/admin/users/${user.id}`, { method: "DELETE" });
      if (!response.ok) throw new Error("Não foi possível excluir o usuário.");
      toast.success(`${user.name} foi excluído permanentemente.`);
      setDeleteDialogOpen(false);
      await mutate();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Falha ao excluir usuário.");
    } finally {
      setDeleting(false);
    }
  }

  function confirmDelete(user: ManagedUser) {
    setPendingDeletion(user);
    setDeleteDialogOpen(true);
  }

  return (
    <section className="space-y-5">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">Usuários</h1>
          <p className="mt-1 text-sm text-gray-500">Gerencie contas e permissões de acesso.</p>
        </div>
        <Link
          href="/dashboard/users/new"
          className="bg-brand-500 rounded-lg px-4 py-2.5 text-sm font-medium text-white"
        >
          Adicionar usuário
        </Link>
      </header>
      {feedback && (
        <p role="status" className="rounded-lg bg-green-50 p-3 text-sm text-green-800">
          {feedback}
        </p>
      )}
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
                  setCurrentPage(1);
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
          <label className="flex h-10 w-full items-center gap-2 rounded-lg border border-gray-300 bg-white px-3 sm:max-w-64 dark:border-gray-700 dark:bg-gray-900">
            <SearchIcon className="size-4 shrink-0 text-gray-400" />
            <input
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setCurrentPage(1);
              }}
              placeholder="Pesquisar..."
              className="list-search-input min-w-0 flex-1 border-0 bg-transparent p-0 text-sm ring-0 outline-none placeholder:text-gray-400 focus:border-0 focus:ring-0 focus:outline-none"
              aria-label="Pesquisar usuários"
            />
          </label>
        </div>

        {loading ? (
          <FullPageLoader />
        ) : rows.length === 0 ? (
          <p className="p-8 text-center text-sm text-gray-500">Nenhum usuário encontrado.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-left text-sm">
              <thead className="bg-gray-50 text-xs text-gray-500 dark:bg-gray-900">
                <tr>
                  <th className="px-5 py-3 font-medium">Nome</th>
                  <th className="px-5 py-3 font-medium">E-mail</th>
                  <th className="px-5 py-3 font-medium">Perfil</th>
                  <th className="px-5 py-3 font-medium">Data de criação</th>
                  <th className="px-5 py-3 font-medium">Status</th>
                  <th className="px-5 py-3 text-center font-medium">Ação</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                {rows.map(({ original: user }) => (
                  <tr key={user.id}>
                    <td className="px-5 py-4 font-medium text-gray-900 dark:text-white">
                      {user.name}
                    </td>
                    <td className="px-5 py-4 text-gray-700 dark:text-gray-300">{user.email}</td>
                    <td className="px-5 py-4 text-gray-700 dark:text-gray-300">
                      {user.role === "ADMIN"
                        ? "Administrador"
                        : user.role === "EDITOR"
                          ? "Editor"
                          : "—"}
                    </td>
                    <td className="px-5 py-4 text-gray-700 dark:text-gray-300">
                      {new Date(user.createdAt).toLocaleDateString("pt-BR")}
                    </td>
                    <td className="px-5 py-4">
                      <Badge variant="light" size="sm" color={user.active ? "success" : "error"}>
                        {user.active ? "Ativo" : "Inativo"}
                      </Badge>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            startNavigationLoader();
                            router.push(`/dashboard/users/${user.id}`);
                          }}
                          aria-label={`Editar ${user.name}`}
                          title="Editar"
                          className="hover:text-brand-600 rounded-md p-2 text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800"
                        >
                          <PencilIcon className="size-4" />
                        </button>
                        {user.id !== currentUserId && (
                          <button
                            type="button"
                            onClick={() => confirmDelete(user)}
                            aria-label={`Excluir ${user.name}`}
                            title="Excluir"
                            className="rounded-md p-2 text-gray-500 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950"
                          >
                            <TrashBinIcon className="size-4" />
                          </button>
                        )}
                        <Switch
                          size="sm"
                          className="h-[21px]"
                          checked={user.active}
                          disabled={updatingId === user.id || user.id === currentUserId}
                          onCheckedChange={() => void setActive(user)}
                          aria-label={
                            user.id === currentUserId
                              ? "Não é possível desativar seu próprio usuário"
                              : `${user.active ? "Desativar" : "Ativar"} ${user.name}`
                          }
                          title={
                            user.id === currentUserId
                              ? "Não é possível desativar seu próprio usuário"
                              : undefined
                          }
                        />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {!loading && filteredUsers.length > 0 && (
          <footer className="flex flex-col gap-3 border-t border-gray-200 px-5 py-4 sm:flex-row sm:items-center sm:justify-between dark:border-gray-800">
            <p className="text-sm text-gray-500">
              Exibindo {startIndex + 1} a {Math.min(startIndex + pageSize, filteredUsers.length)} de{" "}
              {filteredUsers.length} usuários
            </p>
            <nav aria-label="Paginação de usuários" className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setCurrentPage((page) => Math.max(1, page - 1))}
                disabled={safePage === 1}
                aria-label="Página anterior"
                className="rounded-lg border border-gray-300 p-2 text-gray-600 disabled:opacity-40 dark:border-gray-700"
              >
                <ChevronLeftIcon className="size-4" />
              </button>
              <PaginationPageNumbers currentPage={safePage} pageCount={pageCount} onPageChange={setCurrentPage} />
              <button
                type="button"
                onClick={() => setCurrentPage((page) => Math.min(pageCount, page + 1))}
                disabled={safePage === pageCount}
                aria-label="Próxima página"
                className="rounded-lg border border-gray-300 p-2 text-gray-600 disabled:opacity-40 dark:border-gray-700"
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
          if (!open) setPendingDeletion(null);
        }}
      >
        <DialogContent
          className="delete-confirmation-dialog"
          showCloseButton={false}
          role="alertdialog"
          aria-describedby="delete-user-description"
        >
          <DialogHeader>
            <DialogTitle>Excluir usuário permanentemente?</DialogTitle>
            <DialogDescription id="delete-user-description">
              {pendingDeletion && (
                <>
                  A conta de <strong>{pendingDeletion.name}</strong> ({pendingDeletion.email}) será
                  removida permanentemente. Esta ação não pode ser desfeita.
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
              disabled={deleting || !pendingDeletion}
              onClick={() => pendingDeletion && void remove(pendingDeletion)}
            >
              {deleting ? "Excluindo…" : "Excluir permanentemente"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </section>
  );
}

"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import FullPageLoader from "@/components/common/full-page-loader";
import { Link, useRouter } from "@/i18n/navigation";
import { startNavigationLoader } from "@/lib/navigation-loader";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { toast } from "sonner";

const categorySchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Informe o nome da categoria.")
    .max(120, "Use no máximo 120 caracteres."),
});
type CategoryValues = z.infer<typeof categorySchema>;

export default function CategoryForm({ categoryId }: { categoryId?: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(Boolean(categoryId));
  const [pageError, setPageError] = useState("");
  const [slug, setSlug] = useState("");
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting, isDirty, isValid },
  } = useForm<CategoryValues>({
    resolver: zodResolver(categorySchema),
    defaultValues: { name: "" },
    mode: "onChange",
  });

  useEffect(() => {
    if (!categoryId) {
      reset({ name: "" });
      return () => reset({ name: "" });
    }
    let mounted = true;
    void fetch(`/api/admin/documentation-categories/${categoryId}`, { cache: "no-store" })
      .then(async (response) => {
        if (!response.ok)
          throw new Error(
            response.status === 404
              ? "Categoria não encontrada."
              : "Não foi possível carregar a categoria.",
          );
        return (await response.json()) as { name: string; slug: string };
      })
      .then((category) => {
        if (!mounted) return;
        reset({ name: category.name });
        setSlug(category.slug);
      })
      .catch((cause: unknown) => {
        if (mounted)
          setPageError(cause instanceof Error ? cause.message : "Falha ao carregar a categoria.");
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, [categoryId, reset]);

  async function submit(values: CategoryValues) {
    setPageError("");
    try {
      const response = await fetch(
        categoryId
          ? `/api/admin/documentation-categories/${categoryId}`
          : "/api/admin/documentation-categories",
        {
          method: categoryId ? "PATCH" : "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ name: values.name }),
        },
      );
      if (!response.ok) {
        const data = (await response.json().catch(() => null)) as {
          message?: string | string[];
        } | null;
        throw new Error(
          Array.isArray(data?.message)
            ? data.message.join(" ")
            : (data?.message ?? "Não foi possível salvar a categoria."),
        );
      }
      toast.success(
        categoryId ? "Categoria atualizada com sucesso." : "Categoria criada com sucesso.",
      );
      startNavigationLoader();
      router.push("/dashboard/documentation/categories");
      router.refresh();
    } catch (cause) {
      const message = cause instanceof Error ? cause.message : "Falha ao salvar a categoria.";
      setPageError(message);
      toast.error(message);
    }
  }

  if (loading) return <FullPageLoader />;
  return (
    <section className="w-full space-y-5">
      <header>
        <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">
          {categoryId ? "Editar categoria" : "Nova categoria"}
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          {categoryId
            ? "Atualize o nome da categoria."
            : "Informe o nome para cadastrar uma categoria de documentação."}
        </p>
      </header>
      {pageError && (
        <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
          {pageError}
        </p>
      )}
      <form
        noValidate
        onSubmit={handleSubmit(submit)}
        className="w-full space-y-5 rounded-xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-white/3"
      >
        <div>
          <label
            htmlFor="category-name"
            className="block text-sm font-medium text-gray-900 dark:text-white"
          >
            Nome
            <span aria-hidden="true" className="text-red-500">
              *
            </span>
          </label>
          <input
            id="category-name"
            autoComplete="off"
            maxLength={120}
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? "category-name-error" : "category-name-help"}
            {...register("name")}
            className="focus:border-brand-300 focus:ring-brand-500/20 mt-2 h-11 w-full rounded-lg border border-gray-300 bg-transparent px-3 text-sm transition outline-none focus:ring-2 aria-invalid:border-red-500 dark:border-gray-700 dark:bg-gray-900"
          />
          {errors.name ? (
            <p id="category-name-error" role="alert" className="mt-1 text-xs text-red-600">
              {errors.name.message}
            </p>
          ) : (
            <p id="category-name-help" className="mt-1 text-xs text-gray-500">
              O slug será gerado automaticamente a partir do nome.
            </p>
          )}
        </div>
        {categoryId && slug && (
          <p className="text-sm text-gray-500">
            Slug atual: <span className="font-medium text-gray-700 dark:text-gray-300">{slug}</span>
          </p>
        )}
        <div className="flex justify-end gap-3 pt-1">
          <Link
            href="/dashboard/documentation/categories"
            onClick={() => startNavigationLoader()}
            className="form-cancel-button rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-900 dark:border-gray-700 dark:text-white"
          >
            Cancelar
          </Link>
          <button
            type="submit"
            disabled={isSubmitting || !isValid || !isDirty}
            className="bg-brand-500 rounded-lg px-4 py-2.5 text-sm font-medium text-white disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting ? "Salvando…" : "Salvar categoria"}
          </button>
        </div>
      </form>
    </section>
  );
}

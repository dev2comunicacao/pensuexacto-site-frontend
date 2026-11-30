"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import FullPageLoader from "@/components/common/full-page-loader";
import { FileInput } from "@/components/ui/file-input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useRouter } from "@/i18n/navigation";
import { useEffect, useState } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { z } from "zod";
import { toast } from "sonner";
import { FileIcon } from "@/icons";

const schema = z.object({
  title: z.string().trim().min(1, "Informe o título.").max(250),
  categoryId: z.string().uuid("Selecione uma categoria."),
  link: z.union([z.literal(""), z.string().url("Informe uma URL válida.")]).optional(),
});
type Values = z.infer<typeof schema>;
type Category = { id: string; name: string };
type Existing = {
  title: string;
  category: Category;
  link: string | null;
  file: { name: string; size: number } | null;
};

export default function DocumentationForm({ id }: { id?: string }) {
  const router = useRouter();
  const [categories, setCategories] = useState<Category[]>([]);
  const [existing, setExisting] = useState<Existing | null>(null);
  const [loading, setLoading] = useState(true);
  const [pageError, setPageError] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [fileInputKey, setFileInputKey] = useState(0);
  const {
    register,
    handleSubmit,
    setValue,
    control,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { title: "", categoryId: "", link: "" },
  });
  const [title, categoryId, link] = useWatch({ control, name: ["title", "categoryId", "link"] });
  const hasEnteredValue =
    [title, categoryId, link].some((value) => (value ?? "").trim().length > 0) || Boolean(file);
  useEffect(() => {
    if (id) return;
    return () => {
      reset({ title: "", categoryId: "", link: "" });
      setFile(null);
      setExisting(null);
      setPageError("");
      setFileInputKey((key) => key + 1);
    };
  }, [id, reset]);
  useEffect(() => {
    if (id) return;
    return () => {
      reset({ title: "", categoryId: "", link: "" });
      setFile(null);
    };
  }, [id, reset]);
  useEffect(() => {
    let active = true;
    void Promise.all([
      fetch("/api/admin/documentation-categories", { cache: "no-store" }),
      id ? fetch(`/api/admin/documentations/${id}`, { cache: "no-store" }) : Promise.resolve(null),
    ])
      .then(async ([categoryResponse, documentResponse]) => {
        if (!categoryResponse.ok) throw new Error("Não foi possível carregar as categorias.");
        const cats = (await categoryResponse.json()) as Category[];
        const document = documentResponse
          ? documentResponse.ok
            ? ((await documentResponse.json()) as Existing)
            : (() => {
                throw new Error("Não foi possível carregar o documento.");
              })()
          : null;
        if (!active) return;
        setCategories(cats);
        if (document) {
          setExisting(document);
          setValue("title", document.title);
          setValue("categoryId", document.category.id);
          setValue("link", document.link ?? "");
        }
      })
      .catch((cause: unknown) => {
        if (active)
          setPageError(cause instanceof Error ? cause.message : "Falha ao carregar dados.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id, setValue]);
  async function submit(values: Values) {
    setPageError("");
    const body = new FormData();
    body.set("title", values.title);
    body.set("categoryId", values.categoryId);
    if (values.link?.trim()) body.set("link", values.link.trim());
    if (file) body.set("file", file);
    try {
      const response = await fetch(
        id ? `/api/admin/documentations/${id}` : "/api/admin/documentations",
        { method: id ? "PATCH" : "POST", body },
      );
      if (!response.ok) {
        const data = (await response.json().catch(() => null)) as {
          message?: string | string[];
        } | null;
        throw new Error(
          Array.isArray(data?.message)
            ? data.message.join(" ")
            : (data?.message ?? "Não foi possível salvar o documento."),
        );
      }
      if (id) {
        toast.success("Documento atualizado com sucesso.");
      } else {
        reset({ title: "", categoryId: "", link: "" });
        setFile(null);
        setFileInputKey((key) => key + 1);
        toast.success("Documento criado com sucesso.");
      }
      router.push("/dashboard/documentation");
      router.refresh();
    } catch (cause) {
      setPageError(cause instanceof Error ? cause.message : "Falha ao salvar documento.");
    }
  }
  if (loading) return <FullPageLoader />;
  return (
    <section className="w-full space-y-5">
      <header>
        <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">
          {id ? "Editar documentação" : "Nova documentação"}
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          Informe os dados e os arquivos da documentação.
        </p>
      </header>
      {pageError && (
        <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
          {pageError}
        </p>
      )}
      <form
        onSubmit={handleSubmit(submit)}
        className="w-full space-y-5 rounded-xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-white/3"
      >
        <label className="block text-sm font-medium">
          Título<span className="text-red-500">*</span>
          <input
            {...register("title")}
            maxLength={250}
            className="mt-2 w-full rounded-lg border border-gray-300 px-3 py-2.5 dark:bg-gray-900"
          />
          {errors.title && (
            <span role="alert" className="mt-1 block text-xs text-red-600">
              {errors.title.message}
            </span>
          )}
        </label>
        <div>
          <label className="block text-sm font-medium">
            Categoria<span className="text-red-500">*</span>
          </label>
          <Controller
            name="categoryId"
            control={control}
            render={({ field }) => (
              <Select
                value={field.value}
                onValueChange={(value) => {
                  if (value) field.onChange(value);
                }}
                items={categories.map((category) => ({ value: category.id, label: category.name }))}
              >
                <SelectTrigger
                  className="mt-2 w-full"
                  aria-label="Categoria"
                  aria-invalid={Boolean(errors.categoryId)}
                >
                  <SelectValue placeholder="Selecione uma categoria" />
                </SelectTrigger>
                <SelectContent>
                  {categories.map((category) => (
                    <SelectItem key={category.id} value={category.id}>
                      {category.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
          {errors.categoryId && (
            <span role="alert" className="mt-1 block text-xs text-red-600">
              {errors.categoryId.message}
            </span>
          )}
          {categories.length === 0 && (
            <span className="mt-1 block text-xs text-amber-700">
              Cadastre uma categoria antes de criar uma documentação.
            </span>
          )}
        </div>
        <label className="block text-sm font-medium">
          Link (opcional)
          <input
            {...register("link")}
            type="url"
            className="mt-2 w-full rounded-lg border border-gray-300 px-3 py-2.5 dark:bg-gray-900"
          />
          {errors.link && (
            <span role="alert" className="mt-1 block text-xs text-red-600">
              {errors.link.message}
            </span>
          )}
        </label>
        <div>
          <label htmlFor="documentation-file" className="block text-sm font-medium">
            Arquivo<span className="text-gray-500"> (opcional)</span>
          </label>
          <FileInput
            key={fileInputKey}
            id="documentation-file"
            accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
            onChange={(event) => setFile(event.target.files?.[0] ?? null)}
            className="mt-2"
          />
          <p className="mt-1 text-xs text-gray-500">
            PDF, DOC ou DOCX; máximo de 20 MB.
          </p>
          {(file || existing?.file) && (
            <div className="border-brand-200 bg-brand-50/70 dark:border-brand-500/30 dark:bg-brand-500/10 mt-3 flex items-start gap-3 rounded-xl border p-4">
              <span className="text-brand-600 rounded-lg bg-white p-2 shadow-sm dark:bg-gray-900">
                <FileIcon className="size-5" />
              </span>
              <div className="min-w-0">
                <p className="text-brand-700 dark:text-brand-300 text-xs font-semibold tracking-wide uppercase">
                  {file ? "Arquivo selecionado" : "Arquivo atual"}
                </p>
                <p className="mt-1 text-sm font-semibold break-all text-gray-900 dark:text-white">
                  {file?.name ?? existing?.file?.name}
                </p>
                <p className="mt-1 text-xs text-gray-600 dark:text-gray-300">
                  {((file?.size ?? existing?.file?.size ?? 0) / 1024 / 1024).toFixed(2)} MB
                </p>
                <p className="mt-2 text-xs text-gray-600 dark:text-gray-300">
                  {file
                    ? existing?.file
                      ? "O arquivo atual será substituído ao salvar."
                      : "Este arquivo será enviado ao salvar."
                    : "Este arquivo será mantido se nenhum novo arquivo for selecionado."}
                </p>
              </div>
            </div>
          )}
        </div>
        <div className="flex justify-end gap-3">
          <button
            type="button"
            onClick={() => router.push("/dashboard/documentation")}
            className="form-cancel-button rounded-lg border border-gray-300 px-4 py-2.5"
          >
            Cancelar
          </button>
          <button
            disabled={isSubmitting || categories.length === 0 || (!id && !hasEnteredValue)}
            className="bg-brand-500 rounded-lg px-4 py-2.5 font-medium text-white disabled:opacity-60"
          >
            {isSubmitting ? "Salvando…" : "Salvar documentação"}
          </button>
        </div>
      </form>
    </section>
  );
}

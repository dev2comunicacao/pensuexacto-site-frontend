"use client";

import FullPageLoader from "@/components/common/full-page-loader";
import { FileInput } from "@/components/ui/file-input";
import { Link, useRouter } from "@/i18n/navigation";
import { startNavigationLoader } from "@/lib/navigation-loader";
import { zodResolver } from "@hookform/resolvers/zod";
import SaleCategoryImage from "@/components/sales/sale-category-image";
import { useEffect, useState } from "react";
import { useObjectUrl } from "@/hooks/use-object-url";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

const categorySchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Informe o nome da categoria.")
    .max(120, "Use no máximo 120 caracteres."),
});

type CategoryValues = z.infer<typeof categorySchema>;
type CategoryResponse = { name: string; slug: string; imageUrl: string | null };
const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/svg+xml"];

function formatFileSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export default function SaleCategoryForm({ id }: { id?: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(Boolean(id));
  const [pageError, setPageError] = useState("");
  const [slug, setSlug] = useState("");
  const [image, setImage] = useState<File | null>(null);
  const [fileInputKey, setFileInputKey] = useState(0);
  const [imageError, setImageError] = useState("");
  const [currentImage, setCurrentImage] = useState("");
  const [currentImageSize, setCurrentImageSize] = useState<number | null>(null);
  const [currentImageSizeFailed, setCurrentImageSizeFailed] = useState(false);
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
  const [selectedPreview, setPreviewFile] = useObjectUrl();

  useEffect(() => {
    if (id) return;
    return () => {
      reset({ name: "" });
      setSlug("");
      setImage(null);
      setImageError("");
      setCurrentImage("");
      setCurrentImageSize(null);
      setCurrentImageSizeFailed(false);
      setPageError("");
    };
  }, [id, reset]);

  useEffect(() => {
    if (!currentImage) return;
    let mounted = true;
    void fetch(currentImage, { cache: "no-store" })
      .then(async (response) => {
        if (!response.ok) throw new Error("Não foi possível obter o tamanho da imagem.");
        return await response.blob();
      })
      .then((blob) => { if (mounted) setCurrentImageSize(blob.size); })
      .catch(() => { if (mounted) setCurrentImageSizeFailed(true); });
    return () => { mounted = false; };
  }, [currentImage]);

  useEffect(() => {
    if (!id) return;
    let mounted = true;
    void fetch(`/api/admin/sale-categories/${id}`, { cache: "no-store" })
      .then(async (response) => {
        if (!response.ok)
          throw new Error(
            response.status === 404
              ? "Categoria não encontrada."
              : "Não foi possível carregar a categoria.",
          );
        return (await response.json()) as CategoryResponse;
      })
      .then((category) => {
        if (!mounted) return;
        reset({ name: category.name });
        setSlug(category.slug);
        setCurrentImage(category.imageUrl ? `/api/admin${category.imageUrl}` : "");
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
  }, [id, reset]);

  function selectImage(file: File | null) {
    setImageError("");
    setPageError("");
    setCurrentImageSizeFailed(false);
    if (!file) { setImage(null); setPreviewFile(null); return; }
    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      setImage(null);
      setPreviewFile(null);
      setImageError("Selecione uma imagem JPEG, PNG, WebP ou SVG.");
      setFileInputKey((key) => key + 1);
      return;
    }
    if (file.size > MAX_IMAGE_SIZE) {
      setImage(null);
      setPreviewFile(null);
      setImageError("A imagem deve ter no máximo 5 MB.");
      setFileInputKey((key) => key + 1);
      return;
    }
    setImage(file);
    setPreviewFile(file);
  }

  async function submit(values: CategoryValues) {
    setPageError("");
    try {
      const payload = new FormData();
      payload.set("name", values.name);
      if (image) payload.set("image", image);
      const response = await fetch(
        id ? `/api/admin/sale-categories/${id}` : "/api/admin/sale-categories",
        {
          method: id ? "PATCH" : "POST",
          body: payload,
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
      if (id) {
        toast.success("Categoria atualizada com sucesso.");
        startNavigationLoader();
        router.push("/dashboard/sales/categories");
        router.refresh();
      } else {
        reset({ name: "" });
        setSlug("");
        setImage(null);
        setPreviewFile(null);
        setImageError("");
        setCurrentImage("");
        setCurrentImageSize(null);
        setCurrentImageSizeFailed(false);
        setFileInputKey((key) => key + 1);
        toast.success("Categoria criada com sucesso. O formulário foi limpo.");
        startNavigationLoader();
        router.push("/dashboard/sales/categories");
        router.refresh();
      }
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
          {id ? "Editar categoria de venda" : "Nova categoria de venda"}
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          {id
            ? "Atualize o nome da categoria."
            : "Informe o nome para cadastrar uma categoria de vendas."}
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
            htmlFor="sale-category-name"
            className="block text-sm font-medium text-gray-900 dark:text-white"
          >
            Nome
            <span aria-hidden="true" className="text-red-500">
              *
            </span>
          </label>
          <input
            id="sale-category-name"
            autoComplete="off"
            maxLength={120}
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? "sale-category-name-error" : "sale-category-name-help"}
            {...register("name")}
            className="focus:border-brand-300 focus:ring-brand-500/20 mt-2 h-11 w-full rounded-lg border border-gray-300 bg-transparent px-3 text-sm transition outline-none focus:ring-2 aria-invalid:border-red-500 dark:border-gray-700 dark:bg-gray-900"
          />
          {errors.name ? (
            <p id="sale-category-name-error" role="alert" className="mt-1 text-xs text-red-600">
              {errors.name.message}
            </p>
          ) : (
            <p id="sale-category-name-help" className="mt-1 text-xs text-gray-500">
              O slug será gerado automaticamente a partir do nome.
            </p>
          )}
        </div>
        <div>
          <label htmlFor="sale-category-image" className="block text-sm font-medium text-gray-900 dark:text-white">
            Imagem <span className="text-xs font-normal text-gray-500">(opcional)</span>
          </label>
          <div className="mt-2 grid gap-5 lg:grid-cols-[minmax(220px,320px)_minmax(0,1fr)]">
            <div className="order-1 min-w-0 lg:order-2">
              <FileInput
                key={fileInputKey}
                id="sale-category-image"
                accept="image/jpeg,image/png,image/webp,image/svg+xml"
                aria-invalid={Boolean(imageError)}
                aria-describedby="sale-category-image-help"
                onChange={(event) => selectImage(event.currentTarget.files?.[0] ?? null)}
              />
              <p id="sale-category-image-help" className="mt-2 text-xs text-gray-500">
                JPEG, PNG, WebP ou SVG; máximo de 5 MB. {id ? "Deixe vazio para manter a imagem atual." : ""}
              </p>
              {imageError && <p role="alert" className="mt-1 text-xs text-red-600">{imageError}</p>}
              {image ? (
                <div className="mt-3 rounded-lg border border-gray-200 bg-gray-50 p-3 text-sm dark:border-gray-700 dark:bg-gray-900">
                  <p className="break-all font-medium text-gray-800 dark:text-white">{image.name}</p>
                  <p className="mt-1 text-xs text-gray-500">Nova imagem · {formatFileSize(image.size)}</p>
                </div>
              ) : currentImage ? (
                <div className="mt-3 rounded-lg border border-gray-200 bg-gray-50 p-3 text-sm dark:border-gray-700 dark:bg-gray-900">
                  <p className="font-medium text-gray-800 dark:text-white">Imagem atual</p>
                  <p className="mt-1 text-xs text-gray-500">{currentImageSize !== null ? formatFileSize(currentImageSize) : currentImageSizeFailed ? "Tamanho indisponível." : "Obtendo tamanho…"}</p>
                </div>
              ) : <p className="mt-3 text-xs text-gray-500">Nenhuma imagem selecionada.</p>}
            </div>
            <div className="order-2 min-w-0 lg:order-1">
              <div className="mb-2 flex items-center justify-between gap-2">
                <span className="text-sm font-medium text-gray-900 dark:text-white">Pré-visualização</span>
                <span className="text-xs text-gray-500">{image ? "Nova imagem" : currentImage ? "Imagem atual" : "Sem imagem"}</span>
              </div>
              <div className="flex aspect-[4/3] w-full max-w-[320px] items-center justify-center overflow-hidden rounded-xl border border-gray-200 bg-gray-50 p-3 dark:border-gray-700 dark:bg-gray-900">
                {selectedPreview || currentImage ? (
                  <SaleCategoryImage src={selectedPreview || currentImage} isSvg={image ? image.type === "image/svg+xml" : undefined} alt={image ? "Pré-visualização da imagem selecionada" : "Pré-visualização da imagem atual"} className="h-auto w-auto max-h-full max-w-full rounded-lg object-contain" />
                ) : <p className="max-w-56 text-center text-sm text-gray-400">A pré-visualização aparecerá aqui.</p>}
              </div>
            </div>
          </div>
        </div>
        {id && slug && (
          <p className="text-sm text-gray-500">
            Slug atual: <span className="font-medium text-gray-700 dark:text-gray-300">{slug}</span>
          </p>
        )}
        <div className="flex justify-end gap-3 pt-1">
          <Link
            href="/dashboard/sales/categories"
            onClick={() => startNavigationLoader()}
            className="form-cancel-button rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-900 dark:border-gray-700 dark:text-white"
          >
            Cancelar
          </Link>
          <button
            type="submit"
            disabled={isSubmitting || !isValid || Boolean(imageError) || (Boolean(id) && !isDirty && !image)}
            className="bg-brand-500 rounded-lg px-4 py-2.5 text-sm font-medium text-white disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting ? "Salvando…" : "Salvar categoria"}
          </button>
        </div>
      </form>
    </section>
  );
}

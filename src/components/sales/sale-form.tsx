"use client";

import FullPageLoader from "@/components/common/full-page-loader";
import { FileInput } from "@/components/ui/file-input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Link, useRouter } from "@/i18n/navigation";
import { startNavigationLoader } from "@/lib/navigation-loader";
import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useState } from "react";
import { useObjectUrl } from "@/hooks/use-object-url";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
const saleSchema = z.object({
  title: z.string().trim().min(1, "Informe o título.").max(180, "Use no máximo 180 caracteres."),
  categoryId: z.string().uuid("Selecione uma categoria."),
});

type SaleValues = z.infer<typeof saleSchema>;
type Category = { id: string; name: string };
type SaleResponse = SaleValues & {
  id: string;
  slug: string;
  imageUrl: string;
  updatedAt: string;
  category: Category;
};

function formatFileSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export default function SaleForm({ id }: { id?: string }) {
  const router = useRouter();
  const [categories, setCategories] = useState<Category[]>([]);
  const [image, setImage] = useState<File | null>(null);
  const [fileInputKey, setFileInputKey] = useState(0);
  const [imageError, setImageError] = useState("");
  const [currentImage, setCurrentImage] = useState("");
  const [currentImageSize, setCurrentImageSize] = useState<number | null>(null);
  const [currentImageSizeFailed, setCurrentImageSizeFailed] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [loading, setLoading] = useState(true);
  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors, isSubmitting, isDirty, isValid },
  } = useForm<SaleValues>({
    resolver: zodResolver(saleSchema),
    defaultValues: { title: "", categoryId: "" },
    mode: "onChange",
  });
  const [selectedPreview, setPreviewFile] = useObjectUrl();

  useEffect(() => {
    if (id) return;
    return () => {
      reset({ title: "", categoryId: "" });
      setImage(null);
      setImageError("");
      setCurrentImage("");
      setCurrentImageSize(null);
      setCurrentImageSizeFailed(false);
      setSubmitError("");
      setFileInputKey((key) => key + 1);
    };
  }, [id, reset]);

  useEffect(() => {
    let mounted = true;
    void Promise.all([
      fetch("/api/admin/sale-categories", { cache: "no-store" }),
      id ? fetch(`/api/admin/sales/${id}`, { cache: "no-store" }) : Promise.resolve(null),
    ])
      .then(async ([categoryResponse, saleResponse]) => {
        if (!categoryResponse.ok) throw new Error("Não foi possível carregar as categorias.");
        const availableCategories = (await categoryResponse.json()) as Category[];
        let sale: SaleResponse | undefined;
        if (saleResponse) {
          if (!saleResponse.ok)
            throw new Error(
              saleResponse.status === 404
                ? "Venda não encontrada."
                : "Não foi possível carregar a venda.",
            );
          sale = (await saleResponse.json()) as SaleResponse;
        }
        if (!mounted) return;
        setCategories(availableCategories);
        if (sale) {
          reset({ title: sale.title, categoryId: sale.categoryId });
          setCurrentImage(
            `/api/admin${sale.imageUrl}?v=${encodeURIComponent(sale.updatedAt)}`,
          );
        }
      })
      .catch((cause: unknown) => {
        if (mounted)
          setSubmitError(
            cause instanceof Error ? cause.message : "Falha ao carregar o formulário.",
          );
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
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
      .then((blob) => {
        if (mounted) setCurrentImageSize(blob.size);
      })
      .catch(() => {
        if (mounted) setCurrentImageSizeFailed(true);
      });
    return () => {
      mounted = false;
    };
  }, [currentImage]);

  function selectImage(file: File | null) {
    setImageError("");
    setSubmitError("");
    setCurrentImageSizeFailed(false);
    if (!file) {
      setImage(null);
      setPreviewFile(null);
      return;
    }
    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      setImage(null);
      setPreviewFile(null);
      setImageError("Selecione uma imagem JPEG, PNG ou WebP.");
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

  async function submit(values: SaleValues) {
    setSubmitError("");
    if (!id && !image) {
      setImageError("Selecione uma imagem para a venda.");
      return;
    }
    const payload = new FormData();
    payload.set("title", values.title);
    payload.set("categoryId", values.categoryId);
    if (image) payload.set("image", image);
    try {
      const response = await fetch(id ? `/api/admin/sales/${id}` : "/api/admin/sales", {
        method: id ? "PATCH" : "POST",
        body: payload,
      });
      if (!response.ok) {
        const body = (await response.json().catch(() => null)) as {
          message?: string | string[];
        } | null;
        const message = Array.isArray(body?.message) ? body.message.join(" ") : body?.message;
        throw new Error(
          message ??
            (response.status === 413
              ? "A imagem excede o limite de 5 MB."
              : "Não foi possível salvar a venda."),
        );
      }
      if (id) {
        toast.success("Venda atualizada com sucesso.");
        startNavigationLoader();
        router.push("/dashboard/sales");
        router.refresh();
      } else {
        reset({ title: "", categoryId: "" });
        setImage(null);
        setPreviewFile(null);
        setImageError("");
        setCurrentImage("");
        setCurrentImageSize(null);
        setCurrentImageSizeFailed(false);
        setFileInputKey((key) => key + 1);
        toast.success("Venda criada com sucesso. O formulário foi limpo.");
        startNavigationLoader();
        router.push("/dashboard/sales");
        router.refresh();
      }
    } catch (cause) {
      const message =
        cause instanceof Error
          ? cause.message
          : "O serviço está temporariamente indisponível. Tente novamente.";
      setSubmitError(message);
      toast.error(message);
    }
  }

  if (loading) return <FullPageLoader />;
  const canSubmit =
    isValid &&
    Boolean(categories.length) &&
    (id ? isDirty || Boolean(image) : Boolean(image)) &&
    !imageError &&
    !isSubmitting;

  return (
    <section className="w-full space-y-5">
      <header>
        <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">
          {id ? "Editar venda" : "Nova venda"}
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          Informe o título, a categoria e a imagem da venda.
        </p>
      </header>
      {submitError && (
        <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
          {submitError}
        </p>
      )}
      <form
        noValidate
        onSubmit={handleSubmit(submit)}
        className="w-full space-y-5 rounded-xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-white/3"
      >
        <div>
          <label
            htmlFor="sale-title"
            className="block text-sm font-medium text-gray-900 dark:text-white"
          >
            Título
            <span aria-hidden="true" className="text-red-500">
              *
            </span>
          </label>
          <input
            id="sale-title"
            autoComplete="off"
            maxLength={180}
            aria-invalid={Boolean(errors.title)}
            aria-describedby={errors.title ? "sale-title-error" : undefined}
            {...register("title")}
            className="focus:border-brand-300 focus:ring-brand-500/20 mt-2 h-11 w-full rounded-lg border border-gray-300 bg-transparent px-3 text-sm transition outline-none focus:ring-2 aria-invalid:border-red-500 dark:border-gray-700 dark:bg-gray-900"
          />
          {errors.title && (
            <p id="sale-title-error" role="alert" className="mt-1 text-xs text-red-600">
              {errors.title.message}
            </p>
          )}
        </div>
        <div>
          <label
            htmlFor="sale-category"
            className="block text-sm font-medium text-gray-900 dark:text-white"
          >
            Categoria
            <span aria-hidden="true" className="text-red-500">
              *
            </span>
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
                disabled={!categories.length}
                items={categories.map((category) => ({ value: category.id, label: category.name }))}
              >
                <SelectTrigger
                  id="sale-category"
                  className="mt-2 w-full"
                  aria-label="Categoria"
                  aria-invalid={Boolean(errors.categoryId)}
                  aria-describedby={
                    errors.categoryId
                      ? "sale-category-error"
                      : categories.length
                        ? undefined
                        : "sale-category-help"
                  }
                  onBlur={field.onBlur}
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
          {errors.categoryId ? (
            <p id="sale-category-error" role="alert" className="mt-1 text-xs text-red-600">
              {errors.categoryId.message}
            </p>
          ) : (
            !categories.length && (
              <p id="sale-category-help" className="mt-1 text-xs text-red-600">
                Cadastre uma categoria antes de criar vendas.
              </p>
            )
          )}
        </div>
        <div>
          <label
            htmlFor="sale-image"
            className="block text-sm font-medium text-gray-900 dark:text-white"
          >
            Imagem
            <span aria-hidden="true" className="text-red-500">
              {id ? "" : "*"}
            </span>
            {id && <span className="ml-1 text-xs font-normal text-gray-500">(opcional)</span>}
          </label>
          <div className="mt-2 grid gap-5 lg:grid-cols-[minmax(220px,320px)_minmax(0,1fr)]">
            <div className="order-1 min-w-0 lg:order-2">
              <FileInput
                key={fileInputKey}
                id="sale-image"
                accept="image/jpeg,image/png,image/webp"
                aria-invalid={Boolean(imageError)}
                aria-describedby="sale-image-help"
                onChange={(event) => selectImage(event.currentTarget.files?.[0] ?? null)}
              />
              <p id="sale-image-help" className="mt-2 text-xs text-gray-500">
                JPEG, PNG ou WebP; máximo de 5 MB.{" "}
                {id ? "Deixe vazio para manter a imagem atual." : ""}
              </p>
              {imageError && (
                <p role="alert" className="mt-1 text-xs text-red-600">
                  {imageError}
                </p>
              )}
              {image ? (
                <div className="mt-3 rounded-lg border border-gray-200 bg-gray-50 p-3 text-sm dark:border-gray-700 dark:bg-gray-900">
                  <p className="font-medium break-all text-gray-800 dark:text-white">
                    {image.name}
                  </p>
                  <p className="mt-1 text-xs text-gray-500">
                    Imagem selecionada · {formatFileSize(image.size)}
                  </p>
                </div>
              ) : currentImage ? (
                <div className="mt-3 rounded-lg border border-gray-200 bg-gray-50 p-3 text-sm dark:border-gray-700 dark:bg-gray-900">
                  <p className="font-medium text-gray-800 dark:text-white">Imagem atual</p>
                  <p className="mt-1 text-xs text-gray-500">
                    {currentImageSize !== null
                      ? formatFileSize(currentImageSize)
                      : currentImageSizeFailed
                        ? "Tamanho indisponível."
                        : "Obtendo tamanho…"}
                  </p>
                </div>
              ) : (
                <p className="mt-3 text-xs text-gray-500">Nenhuma imagem selecionada.</p>
              )}
            </div>
            <div className="order-2 min-w-0 lg:order-1">
              <div className="mb-2 flex items-center justify-between gap-2">
                <span className="text-sm font-medium text-gray-900 dark:text-white">
                  Pré-visualização
                </span>
                <span className="text-xs text-gray-500">
                  {image ? "Nova imagem" : currentImage ? "Imagem atual" : "Sem imagem"}
                </span>
              </div>
              <div className="flex aspect-[4/3] w-full max-w-[320px] items-center justify-center overflow-hidden rounded-xl border border-gray-200 bg-gray-50 p-3 dark:border-gray-700 dark:bg-gray-900">
                {selectedPreview || currentImage ? (
                  <img
                    src={selectedPreview || currentImage}
                    alt={
                      image
                        ? "Pré-visualização da imagem selecionada"
                        : "Pré-visualização da imagem atual da venda"
                    }
                    width={640}
                    height={480}
                    className="h-full w-full rounded-lg object-contain"
                  />
                ) : (
                  <p className="max-w-56 text-center text-sm text-gray-400">
                    A pré-visualização da imagem aparecerá aqui.
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
        <div className="flex justify-end gap-3 pt-1">
          <Link
            href="/dashboard/sales"
            onClick={() => startNavigationLoader()}
            className="form-cancel-button rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-900 dark:border-gray-700 dark:text-white"
          >
            Cancelar
          </Link>
          <button
            type="submit"
            disabled={!canSubmit}
            className="bg-brand-500 rounded-lg px-4 py-2.5 text-sm font-medium text-white disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting ? "Salvando…" : "Salvar venda"}
          </button>
        </div>
      </form>
    </section>
  );
}

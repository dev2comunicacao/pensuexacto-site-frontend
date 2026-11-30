"use client";

import dynamic from "next/dynamic";
import FullPageLoader from "@/components/common/full-page-loader";
import { useTheme } from "@/contexts/theme-context";
import { FileInput } from "@/components/ui/file-input";
import { useRouter } from "@/i18n/navigation";
import { startNavigationLoader } from "@/lib/navigation-loader";
import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useRef, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { z } from "zod";
import { toast } from "sonner";

const Editor = dynamic(() => import("@tinymce/tinymce-react").then((module) => module.Editor), {
  ssr: false,
  loading: () => (
    <div
      role="status"
      className="h-[420px] rounded-lg border border-gray-300 bg-gray-50 dark:bg-gray-900"
    >
      Carregando editor…
    </div>
  ),
});

const postSchema = z.object({
  title: z.string().trim().min(1, "Informe o título.").max(200, "Use no máximo 200 caracteres."),
  subtitle: z
    .string()
    .trim()
    .min(1, "Informe o subtítulo.")
    .max(300, "Use no máximo 300 caracteres."),
  content: z.string().trim().min(1, "Informe o conteúdo da publicação."),
});
type PostValues = z.infer<typeof postSchema>;
type PostResponse = PostValues & { id: string; slug: string; imageUrl: string; updatedAt: string };
const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];

function formatFileSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function slugFromTitle(title: string) {
  return title
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLocaleLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export default function BlogPostForm({ postId }: { postId?: string }) {
  const router = useRouter();
  const { theme } = useTheme();
  const [loading, setLoading] = useState(Boolean(postId));
  const [pageError, setPageError] = useState("");
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [imageError, setImageError] = useState("");
  const [currentImage, setCurrentImage] = useState("");
  const [currentImageSize, setCurrentImageSize] = useState<number | null>(null);
  const [currentImageSizeFailed, setCurrentImageSizeFailed] = useState(false);
  const [selectedPreview, setSelectedPreview] = useState("");
  const [imageInputKey, setImageInputKey] = useState(0);
  const [savedTitle, setSavedTitle] = useState("");
  const [savedSlug, setSavedSlug] = useState("");
  const previewRef = useRef("");
  const {
    register,
    handleSubmit,
    setValue,
    control,
    reset,
    formState: { errors, isSubmitting, isDirty, isValid },
  } = useForm<PostValues>({
    resolver: zodResolver(postSchema),
    defaultValues: { title: "", subtitle: "", content: "" },
    mode: "onChange",
  });
  const content = useWatch({ control, name: "content" });
  const title = useWatch({ control, name: "title" });
  const slugPreview = postId && title.trim() === savedTitle ? savedSlug : slugFromTitle(title);
  const preview = selectedPreview || currentImage;

  useEffect(
    () => () => {
      if (previewRef.current) URL.revokeObjectURL(previewRef.current);
    },
    [],
  );

  useEffect(() => {
    if (postId) return;
    return () => {
      reset({ title: "", subtitle: "", content: "" });
      setSelectedImage(null);
      setSelectedPreview("");
      setCurrentImage("");
      setCurrentImageSize(null);
      setCurrentImageSizeFailed(false);
      setImageError("");
      setImageInputKey((key) => key + 1);
    };
  }, [postId, reset]);

  function selectImage(file: File | null) {
    if (previewRef.current) URL.revokeObjectURL(previewRef.current);
    setImageError("");
    setPageError("");
    setCurrentImageSizeFailed(false);
    if (file && !ALLOWED_IMAGE_TYPES.includes(file.type)) {
      setSelectedImage(null);
      setSelectedPreview("");
      previewRef.current = "";
      setImageError("Selecione uma imagem JPEG, PNG ou WebP.");
      setImageInputKey((key) => key + 1);
      return;
    }
    if (file && file.size > MAX_IMAGE_SIZE) {
      setSelectedImage(null);
      setSelectedPreview("");
      previewRef.current = "";
      setImageError("A imagem deve ter no máximo 5 MB.");
      setImageInputKey((key) => key + 1);
      return;
    }
    const objectUrl = file ? URL.createObjectURL(file) : "";
    previewRef.current = objectUrl;
    setSelectedPreview(objectUrl);
    setSelectedImage(file);
  }

  useEffect(() => {
    if (!postId) return;
    let mounted = true;
    void fetch(`/api/admin/blog-posts/${postId}`, { cache: "no-store" })
      .then(async (response) => {
        if (!response.ok) throw new Error("Não foi possível carregar esta publicação.");
        return (await response.json()) as PostResponse;
      })
      .then((post) => {
        if (!mounted) return;
        setValue("title", post.title);
        setValue("subtitle", post.subtitle);
        setValue("content", post.content);
        setCurrentImage(`/api/admin${post.imageUrl}?v=${encodeURIComponent(post.updatedAt)}`);
        setSavedTitle(post.title);
        setSavedSlug(post.slug);
      })
      .catch((cause: unknown) => {
        if (mounted)
          setPageError(cause instanceof Error ? cause.message : "Falha ao carregar a publicação.");
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, [postId, setValue]);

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

  async function submit(values: PostValues) {
    setPageError("");
    if (!postId && !selectedImage) {
      setImageError("Selecione uma imagem para a publicação.");
      return;
    }
    const payload = new FormData();
    payload.set("title", values.title);
    payload.set("subtitle", values.subtitle);
    payload.set("content", values.content);
    if (selectedImage) payload.set("image", selectedImage);
    try {
      const response = await fetch(
        postId ? `/api/admin/blog-posts/${postId}` : "/api/admin/blog-posts",
        {
          method: postId ? "PATCH" : "POST",
          body: payload,
        },
      );
      if (!response.ok) {
        const messages: Record<number, string> = {
          400: "Confira os campos e a imagem enviados.",
          401: "Sua sessão expirou. Entre novamente.",
          403: "Você não tem permissão para gerenciar publicações.",
          404: "Esta publicação não foi encontrada.",
          413: "A imagem excede o limite de 5 MB.",
        };
        setPageError(
          messages[response.status] ?? "Não foi possível salvar a publicação. Tente novamente.",
        );
        return;
      }
      toast.success(
        postId ? "Publicação atualizada com sucesso." : "Publicação criada com sucesso.",
      );
      if (!postId) {
        reset({ title: "", subtitle: "", content: "" });
        setSelectedImage(null);
        setSelectedPreview("");
        setCurrentImage("");
        setCurrentImageSize(null);
        setCurrentImageSizeFailed(false);
        setImageError("");
        if (selectedPreview) URL.revokeObjectURL(selectedPreview);
        setImageInputKey((key) => key + 1);
      }
      startNavigationLoader();
      router.push("/dashboard/blog");
      router.refresh();
    } catch {
      setPageError("O serviço está temporariamente indisponível. Tente novamente.");
    }
  }

  if (loading) return <FullPageLoader />;
  return (
    <section className="w-full space-y-5">
      <header>
        <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">
          {postId ? "Editar publicação" : "Nova publicação"}
        </h1>
        <p className="mt-1 text-sm text-gray-500">Informe os dados e o conteúdo da publicação.</p>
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
        <div>
          <label className="block text-sm font-medium">
            Título<span className="text-red-500">*</span>
            <input
              {...register("title")}
              maxLength={200}
              className="mt-2 w-full rounded-lg border border-gray-300 px-3 py-2.5 dark:bg-gray-900"
            />
            {errors.title && (
              <span role="alert" className="mt-1 block text-xs text-red-600">
                {errors.title.message}
              </span>
            )}
          </label>
          <p className="mt-1 text-xs text-gray-500" aria-live="polite">
            Slug:{" "}
            {slugPreview ? (
              <a
                href={`/blog/${encodeURIComponent(slugPreview)}`}
                target="_blank"
                rel="noreferrer"
                className="text-brand-600 decoration-brand-300 hover:text-brand-700 font-medium underline underline-offset-2"
              >
                {slugPreview}
              </a>
            ) : (
              <span>será gerado automaticamente pelo título</span>
            )}
            <span className="ml-1">(pode receber um número se já existir)</span>
          </p>
        </div>
        <label className="block text-sm font-medium">
          Subtítulo<span className="text-red-500">*</span>
          <input
            {...register("subtitle")}
            maxLength={300}
            className="mt-2 w-full rounded-lg border border-gray-300 px-3 py-2.5 dark:bg-gray-900"
          />
          {errors.subtitle && (
            <span role="alert" className="mt-1 block text-xs text-red-600">
              {errors.subtitle.message}
            </span>
          )}
        </label>
        <div>
          <label className="mb-2 block text-sm font-medium">
            Conteúdo<span className="text-red-500">*</span>
          </label>
          <Editor
            key={theme}
            apiKey={process.env.NEXT_PUBLIC_TINYMCE_API_KEY || "no-api-key"}
            value={content}
            onEditorChange={(value) =>
              setValue("content", value, { shouldDirty: true, shouldValidate: true })
            }
            init={{
              height: 420,
              menubar: false,
              plugins: "lists link image table code",
              skin: theme === "dark" ? "oxide-dark" : "oxide",
              content_css: theme === "dark" ? "dark" : "default",
              toolbar:
                "undo redo | blocks | bold italic underline | forecolor backcolor | alignleft aligncenter alignright | bullist numlist | link image | removeformat | code",
              branding: false,
            }}
          />
          {errors.content && (
            <span role="alert" className="mt-1 block text-xs text-red-600">
              {errors.content.message}
            </span>
          )}
        </div>
        <div>
          <label
            htmlFor="post-image"
            className="block text-sm font-medium text-gray-900 dark:text-white"
          >
            Imagem<span className="text-red-500">{postId ? "" : "*"}</span>
          </label>
          <div className="mt-2 grid gap-5 lg:grid-cols-[minmax(220px,320px)_minmax(0,1fr)]">
            <div className="order-1 min-w-0 lg:order-2">
              <FileInput
                key={imageInputKey}
                id="post-image"
                accept="image/jpeg,image/png,image/webp"
                aria-invalid={Boolean(imageError)}
                aria-describedby="post-image-help post-image-error"
                onChange={(event) => selectImage(event.currentTarget.files?.[0] ?? null)}
              />
              <p id="post-image-help" className="mt-2 text-xs text-gray-500">
                JPEG, PNG ou WebP; máximo de 5 MB.{" "}
                {postId ? "Deixe vazio para manter a imagem atual." : ""}
              </p>
              {imageError && (
                <p id="post-image-error" role="alert" className="mt-1 text-xs text-red-600">
                  {imageError}
                </p>
              )}
              {selectedImage ? (
                <div className="mt-3 rounded-lg border border-gray-200 bg-gray-50 p-3 text-sm dark:border-gray-700 dark:bg-gray-900">
                  <p className="font-medium break-all text-gray-800 dark:text-white">
                    {selectedImage.name}
                  </p>
                  <p className="mt-1 text-xs text-gray-500">
                    Nova imagem · {formatFileSize(selectedImage.size)}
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
                  {selectedImage ? "Nova imagem" : currentImage ? "Imagem atual" : "Sem imagem"}
                </span>
              </div>
              <div className="flex aspect-[4/3] w-full max-w-[320px] items-center justify-center overflow-hidden rounded-xl border border-gray-200 bg-gray-50 p-3 dark:border-gray-700 dark:bg-gray-900">
                {preview ? (
                  <img
                    src={preview}
                    alt={
                      selectedImage
                        ? "Pré-visualização da nova imagem"
                        : "Pré-visualização da imagem atual"
                    }
                    width={640}
                    height={480}
                    className="h-auto max-h-full w-auto max-w-full rounded-lg object-contain"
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
        <div className="flex justify-end gap-3">
          <button
            type="button"
            onClick={() => {
              startNavigationLoader();
              router.push("/dashboard/blog");
            }}
            className="form-cancel-button rounded-lg border border-gray-300 px-4 py-2.5"
          >
            Cancelar
          </button>
          <button
            disabled={
              isSubmitting ||
              !isValid ||
              Boolean(imageError) ||
              (postId ? !isDirty && !selectedImage : !selectedImage)
            }
            className="bg-brand-500 rounded-lg px-4 py-2.5 font-medium text-white disabled:opacity-60"
          >
            {isSubmitting ? "Salvando…" : "Salvar publicação"}
          </button>
        </div>
      </form>
    </section>
  );
}

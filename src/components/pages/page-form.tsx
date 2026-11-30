"use client";

import FullPageLoader from "@/components/common/full-page-loader";
import { FileInput } from "@/components/ui/file-input";
import { usePathname, useRouter } from "@/i18n/navigation";
import { useTheme } from "@/contexts/theme-context";
import { startNavigationLoader } from "@/lib/navigation-loader";
import { zodResolver } from "@hookform/resolvers/zod";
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
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { useFieldArray, useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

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

const schema = z.object({
  title: z.string().trim().min(1, "Informe o título.").max(200, "Use no máximo 200 caracteres."),
  subtitle: z.string().max(300, "Use no máximo 300 caracteres."),
  content: z.string(),
  faqs: z
    .array(
      z.object({
        question: z.string().trim().min(1, "Informe a pergunta."),
        answer: z.string().trim().min(1, "Informe a resposta."),
      }),
    )
    .max(100),
});
type Values = z.infer<typeof schema>;
type Page = Values & { id: string; slug: string; image: string | null; updatedAt: string };
const emptyValues: Values = { title: "", subtitle: "", content: "", faqs: [] };
const allowed = ["image/jpeg", "image/png", "image/webp"];

function SortableFaqCard({
  id,
  index,
  onRemove,
  children,
}: {
  id: string;
  index: number;
  onRemove: () => void;
  children: React.ReactNode;
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id });

  return (
    <section
      ref={setNodeRef}
      style={{
        transform: CSS.Transform.toString(transform),
        transition,
        position: isDragging ? "relative" : undefined,
        zIndex: isDragging ? 1 : undefined,
      }}
      className={`rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-gray-900 ${isDragging ? "ring-brand-500/30 shadow-lg ring-1" : ""}`}
    >
      <header className="flex items-center justify-between gap-3 border-b border-gray-100 pb-3 dark:border-gray-800">
        <div className="flex min-w-0 items-center gap-3">
          <button
            ref={setActivatorNodeRef}
            type="button"
            {...attributes}
            {...listeners}
            aria-label={`Arraste para reordenar a pergunta ${index + 1}`}
            title="Arraste para reordenar"
            className="focus-visible:ring-brand-500 cursor-grab touch-none rounded px-1 text-lg leading-none text-gray-400 hover:bg-gray-100 focus-visible:ring-2 active:cursor-grabbing dark:hover:bg-white/10"
          >
            ⠿
          </button>
          <h3 className="truncate text-sm font-medium text-gray-900 dark:text-white">
            Pergunta {index + 1}
          </h3>
        </div>
        <button
          type="button"
          onClick={onRemove}
          className="shrink-0 rounded-lg border border-red-200 px-3 py-2 text-sm font-medium text-red-600 transition-colors hover:bg-red-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-500 dark:border-red-900 dark:text-red-400 dark:hover:bg-red-950/40"
        >
          Remover pergunta
        </button>
      </header>
      <div className="space-y-3 pt-3">{children}</div>
    </section>
  );
}

function slugFromTitle(title: string) {
  return title
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLocaleLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export default function PageForm({ pageId }: { pageId?: string }) {
  const pathname = usePathname();
  const router = useRouter();
  const { theme } = useTheme();
  const [loading, setLoading] = useState(Boolean(pageId));
  const [pageError, setPageError] = useState("");
  const [image, setImage] = useState<File | null>(null);
  const [removeImageRequested, setRemoveImageRequested] = useState(false);
  const [imageUrl, setImageUrl] = useState("");
  const [selectedPreview, setSelectedPreview] = useState("");
  const previewRef = useRef("");
  const [imageError, setImageError] = useState("");
  const [savedTitle, setSavedTitle] = useState("");
  const [savedSlug, setSavedSlug] = useState("");
  const [imageInputKey, setImageInputKey] = useState(0);
  const {
    register,
    control,
    handleSubmit,
    reset,
    setValue,
    formState: { errors, isSubmitting, isDirty, isValid },
  } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: emptyValues,
    mode: "onChange",
  });
  const { fields, append, remove, move } = useFieldArray({ control, name: "faqs" });
  const title = useWatch({ control, name: "title" });
  const content = useWatch({ control, name: "content" });
  const faqValues = useWatch({ control, name: "faqs" });
  const slugPreview = pageId && title.trim() === savedTitle ? savedSlug : slugFromTitle(title);
  const faqSensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  function reorderFaqs(event: DragEndEvent) {
    if (!event.over || event.active.id === event.over.id) return;
    const from = fields.findIndex((faq) => faq.id === event.active.id);
    const to = fields.findIndex((faq) => faq.id === event.over?.id);
    if (from >= 0 && to >= 0) move(from, to);
  }

  useEffect(
    () => () => {
      if (previewRef.current) URL.revokeObjectURL(previewRef.current);
    },
    [],
  );

  useEffect(() => {
    if (pageId || pathname !== "/dashboard/pages/new") return;
    const frame = requestAnimationFrame(() => {
      reset(emptyValues);
      setImage(null);
      setRemoveImageRequested(false);
      setImageUrl("");
      setImageError("");
      setPageError("");
      setSavedTitle("");
      setSavedSlug("");
      if (previewRef.current) URL.revokeObjectURL(previewRef.current);
      previewRef.current = "";
      setSelectedPreview("");
      setImageInputKey((key) => key + 1);
    });
    return () => cancelAnimationFrame(frame);
  }, [pageId, pathname, reset]);

  useEffect(() => {
    if (!pageId) return;
    let active = true;
    void fetch(`/api/admin/pages/${pageId}`, { cache: "no-store" })
      .then(async (response) => {
        if (!response.ok)
          throw new Error(
            response.status === 404
              ? "Esta página não foi encontrada."
              : "Não foi possível carregar a página.",
          );
        return (await response.json()) as Page;
      })
      .then((page) => {
        if (!active) return;
        reset({
          title: page.title,
          subtitle: page.subtitle ?? "",
          content: page.content ?? "",
          faqs: page.faqs.map(({ question, answer }) => ({ question, answer })),
        });
        setSavedTitle(page.title);
        setSavedSlug(page.slug);
        setRemoveImageRequested(false);
        setImageUrl(
          page.image ? `/api/admin${page.image}?v=${encodeURIComponent(page.updatedAt)}` : "",
        );
      })
      .catch((error: unknown) => {
        if (active)
          setPageError(error instanceof Error ? error.message : "Falha ao carregar a página.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [pageId, reset]);

  async function submit(values: Values) {
    setPageError("");
    setImageError("");
    const payload = new FormData();
    payload.set("title", values.title);
    payload.set("subtitle", values.subtitle);
    payload.set("content", values.content);
    payload.set("faqs", JSON.stringify(values.faqs));
    if (image) payload.set("image", image);
    if (pageId) payload.set("removeImage", String(removeImageRequested));
    try {
      const response = await fetch(pageId ? `/api/admin/pages/${pageId}` : "/api/admin/pages", {
        method: pageId ? "PATCH" : "POST",
        body: payload,
      });
      if (!response.ok) {
        const body = (await response.json().catch(() => null)) as {
          message?: string | string[];
        } | null;
        const apiMessage = Array.isArray(body?.message) ? body.message.join(" ") : body?.message;
        const messages: Record<number, string> = {
          401: "Sua sessão expirou. Entre novamente.",
          403: "Você não tem permissão para gerenciar páginas.",
          404: "Esta página não foi encontrada.",
          413: "A imagem excede o limite de 5 MB.",
        };
        setPageError(
          messages[response.status] ?? apiMessage ?? "Não foi possível salvar a página.",
        );
        return;
      }
      toast.success(pageId ? "Página atualizada com sucesso." : "Página criada com sucesso.");
      startNavigationLoader();
      router.push("/dashboard/pages");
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
          {pageId ? "Editar página" : "Nova página"}
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          Gerencie o conteúdo e as perguntas frequentes da página.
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
        className="w-full space-y-5 rounded-xl border border-gray-200 bg-white p-6 text-gray-900 dark:border-gray-800 dark:bg-white/3 dark:text-white"
      >
        <div>
          <label htmlFor="page-title" className="block text-sm font-medium">
            Título
            <span aria-hidden="true" className="text-red-500">
              *
            </span>
          </label>
          <input
            id="page-title"
            maxLength={200}
            aria-invalid={Boolean(errors.title)}
            aria-describedby={errors.title ? "page-title-error" : undefined}
            {...register("title")}
            className="mt-2 w-full rounded-lg border border-gray-300 bg-transparent px-3 py-2.5 text-sm text-gray-900 dark:border-gray-700 dark:bg-gray-900 dark:text-white"
          />
          {errors.title && (
            <p id="page-title-error" role="alert" className="mt-1 text-xs text-red-600">
              {errors.title.message}
            </p>
          )}
          <p className="mt-1 text-xs text-gray-500" aria-live="polite">
            Slug:{" "}
            {slugPreview ? (
              <span className="text-brand-600 font-medium underline underline-offset-2">
                {slugPreview}
              </span>
            ) : (
              <span>será gerado automaticamente pelo título</span>
            )}{" "}
            <span>(pode receber um número se já existir)</span>
          </p>
        </div>
        <div>
          <label htmlFor="page-subtitle" className="block text-sm font-medium">
            Subtítulo <span className="text-gray-500">(opcional)</span>
          </label>
          <input
            id="page-subtitle"
            maxLength={300}
            aria-invalid={Boolean(errors.subtitle)}
            {...register("subtitle")}
            className="mt-2 h-11 w-full rounded-lg border border-gray-300 bg-transparent px-3 text-sm text-gray-900 dark:border-gray-700 dark:bg-gray-900 dark:text-white"
          />
        </div>
        <div>
          <label htmlFor="page-content" className="block text-sm font-medium">
            Conteúdo <span className="text-gray-500">(opcional)</span>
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
        </div>
        <div>
          <label htmlFor="page-image" className="block text-sm font-medium">
            Imagem <span className="text-gray-500">(opcional)</span>
          </label>
          <div className="mt-2 grid gap-5 lg:grid-cols-[minmax(220px,320px)_minmax(0,1fr)]">
            <div className="order-1 min-w-0 lg:order-2">
              <FileInput
                key={imageInputKey}
                id="page-image"
                accept="image/jpeg,image/png,image/webp"
                aria-invalid={Boolean(imageError)}
                aria-describedby="page-image-help page-image-error"
                onChange={(event) => {
                  const file = event.currentTarget.files?.[0] ?? null;
                  setImageError("");
                  if (file) setRemoveImageRequested(false);
                  if (previewRef.current) URL.revokeObjectURL(previewRef.current);
                  previewRef.current = "";
                  setSelectedPreview("");
                  if (file && !allowed.includes(file.type)) {
                    setImage(null);
                    setImageError("Selecione uma imagem JPEG, PNG ou WebP.");
                    return;
                  }
                  if (file && file.size > 5 * 1024 * 1024) {
                    setImage(null);
                    setImageError("A imagem deve ter no máximo 5 MB.");
                    return;
                  }
                  setImage(file);
                  if (file) {
                    previewRef.current = URL.createObjectURL(file);
                    setSelectedPreview(previewRef.current);
                  }
                }}
              />
              <p id="page-image-help" className="mt-2 text-xs text-gray-500">
                JPEG, PNG ou WebP; máximo de 5 MB.{" "}
                {pageId ? "Deixe vazio para manter a imagem atual." : ""}
              </p>
              {imageError && (
                <p id="page-image-error" role="alert" className="mt-1 text-xs text-red-600">
                  {imageError}
                </p>
              )}
              {image ? (
                <div className="mt-3 rounded-lg border border-gray-200 bg-gray-50 p-3 text-sm dark:border-gray-700 dark:bg-gray-900">
                  <p className="font-medium break-all text-gray-800 dark:text-white">
                    {image.name}
                  </p>
                  <p className="mt-1 text-xs text-gray-500">
                    Nova imagem · {(image.size / 1024).toFixed(1)} KB
                  </p>
                </div>
              ) : imageUrl ? (
                <div className="mt-3 rounded-lg border border-gray-200 bg-gray-50 p-3 text-sm dark:border-gray-700 dark:bg-gray-900">
                  <p className="font-medium text-gray-800 dark:text-white">Imagem atual</p>
                  <p className="mt-1 text-xs text-gray-500">
                    {removeImageRequested
                      ? "A imagem será removida ao salvar."
                      : "A imagem será mantida se nenhum arquivo for selecionado."}
                  </p>
                  {pageId && (
                    <button
                      type="button"
                      onClick={() => {
                        setImageError("");
                        if (removeImageRequested) {
                          setRemoveImageRequested(false);
                        } else {
                          setImage(null);
                          setRemoveImageRequested(true);
                          setImageInputKey((key) => key + 1);
                        }
                      }}
                      className="mt-2 text-sm font-medium text-red-600 hover:underline dark:text-red-400"
                    >
                      {removeImageRequested ? "Manter imagem atual" : "Remover imagem"}
                    </button>
                  )}
                </div>
              ) : null}
            </div>
            <div className="order-2 min-w-0 lg:order-1">
              <div className="mb-2 flex items-center justify-between gap-2">
                <span className="text-sm font-medium text-gray-900 dark:text-white">
                  Pré-visualização
                </span>
                <span className="text-xs text-gray-500">
                  {image
                    ? "Nova imagem"
                    : removeImageRequested
                      ? "Será removida"
                      : imageUrl
                        ? "Imagem atual"
                        : "Sem imagem"}
                </span>
              </div>
              <div className="flex aspect-[4/3] w-full max-w-[320px] items-center justify-center overflow-hidden rounded-xl border border-gray-200 bg-gray-50 p-3 dark:border-gray-700 dark:bg-gray-900">
                {removeImageRequested ? (
                  <p className="max-w-56 text-center text-sm text-gray-500">
                    A imagem atual será removida ao salvar.
                  </p>
                ) : selectedPreview || imageUrl ? (
                  <img
                    src={selectedPreview || imageUrl}
                    alt={
                      image ? "Pré-visualização da nova imagem" : "Pré-visualização da imagem atual"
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
        <fieldset className="space-y-3">
          <legend className="text-sm font-medium">
            Perguntas frequentes <span className="text-gray-500">(opcional)</span>
          </legend>
          <DndContext
            sensors={faqSensors}
            collisionDetection={closestCenter}
            onDragEnd={reorderFaqs}
          >
            <SortableContext
              items={fields.map((faq) => faq.id)}
              strategy={verticalListSortingStrategy}
            >
              <div className="space-y-3">
                {fields.map((faq, index) => (
                  <SortableFaqCard
                    key={faq.id}
                    id={faq.id}
                    index={index}
                    onRemove={() => remove(index)}
                  >
                    <div>
                      <label htmlFor={`faq-question-${index}`} className="block text-sm">
                        Pergunta {index + 1}
                        <span aria-hidden="true" className="text-red-500">
                          *
                        </span>
                      </label>
                      <input
                        id={`faq-question-${index}`}
                        {...register(`faqs.${index}.question`)}
                        aria-invalid={Boolean(errors.faqs?.[index]?.question)}
                        aria-describedby={
                          errors.faqs?.[index]?.question ? `faq-question-error-${index}` : undefined
                        }
                        className="mt-1 h-11 w-full rounded-lg border border-gray-300 bg-transparent px-3 text-sm text-gray-900 dark:border-gray-700 dark:bg-gray-900 dark:text-white"
                      />
                      {errors.faqs?.[index]?.question && (
                        <p
                          id={`faq-question-error-${index}`}
                          role="alert"
                          className="mt-1 text-xs text-red-600"
                        >
                          {errors.faqs[index]?.question?.message}
                        </p>
                      )}
                    </div>
                    <div>
                      <label className="block text-sm">
                        Resposta
                        <span aria-hidden="true" className="text-red-500">
                          *
                        </span>
                      </label>
                      <div className="mt-1">
                        <Editor
                          key={`${theme}-faq-${faq.id}`}
                          apiKey={process.env.NEXT_PUBLIC_TINYMCE_API_KEY || "no-api-key"}
                          value={faqValues?.[index]?.answer ?? ""}
                          onEditorChange={(value) =>
                            setValue(`faqs.${index}.answer`, value, {
                              shouldDirty: true,
                              shouldValidate: true,
                            })
                          }
                          init={{
                            height: 240,
                            menubar: false,
                            plugins: "lists link table code",
                            toolbar:
                              "undo redo | blocks | bold italic underline | forecolor backcolor | bullist numlist | link table | removeformat | code",
                            branding: false,
                            skin: theme === "dark" ? "oxide-dark" : "oxide",
                            content_css: theme === "dark" ? "dark" : "default",
                          }}
                        />
                      </div>
                      {errors.faqs?.[index]?.answer && (
                        <p
                          id={`faq-answer-error-${index}`}
                          role="alert"
                          className="mt-1 text-xs text-red-600"
                        >
                          {errors.faqs[index]?.answer?.message}
                        </p>
                      )}
                    </div>
                  </SortableFaqCard>
                ))}
              </div>
            </SortableContext>
          </DndContext>
          <button
            type="button"
            onClick={() => append({ question: "", answer: "" })}
            className="rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 dark:border-gray-700 dark:text-white"
          >
            Adicionar FAQ
          </button>
        </fieldset>
        <div className="flex justify-end gap-3">
          <button
            type="button"
            disabled={isSubmitting}
            onClick={() => {
              startNavigationLoader();
              router.push("/dashboard/pages");
            }}
            className="form-cancel-button rounded-lg border border-gray-300 px-4 py-2.5"
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={
              isSubmitting ||
              !isValid ||
              (!isDirty && !image && !removeImageRequested && Boolean(pageId))
            }
            className="bg-brand-500 rounded-lg px-4 py-2.5 font-medium text-white disabled:opacity-60"
          >
            {isSubmitting ? "Salvando…" : "Salvar página"}
          </button>
        </div>
      </form>
    </section>
  );
}

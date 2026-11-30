"use client";

import FullPageLoader from "@/components/common/full-page-loader";
import { useTheme } from "@/contexts/theme-context";
import { FileInput } from "@/components/ui/file-input";
import { usePathname, useRouter } from "@/i18n/navigation";
import { startNavigationLoader } from "@/lib/navigation-loader";
import { zodResolver } from "@hookform/resolvers/zod";
import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { Controller, useFieldArray, useForm, useWatch } from "react-hook-form";
import { z } from "zod";
import { toast } from "sonner";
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

const Editor = dynamic(() => import("@tinymce/tinymce-react").then((module) => module.Editor), {
  ssr: false,
  loading: () => (
    <div
      role="status"
      className="h-[320px] rounded-lg border border-gray-300 bg-gray-50 dark:bg-gray-900"
    >
      Carregando editor…
    </div>
  ),
});

const schema = z.object({
  title: z.string().trim().min(1, "Informe o título.").max(200),
  subtitle: z.string().trim().min(1, "Informe o subtítulo.").max(300),
  description: z.string().trim().min(1, "Informe a descrição.").max(20000),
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
type Calibration = Values & { id: string; slug: string; image: string; updatedAt: string };
const MAX_SIZE = 5 * 1024 * 1024;
const TYPES = ["image/jpeg", "image/png", "image/webp"];

export default function CalibrationForm({ calibrationId }: { calibrationId?: string }) {
  const pathname = usePathname();
  const router = useRouter();
  const { theme } = useTheme();
  const [loading, setLoading] = useState(Boolean(calibrationId));
  const [pageError, setPageError] = useState("");
  const [imageError, setImageError] = useState("");
  const [image, setImage] = useState<File | null>(null);
  const [preview, setPreview] = useState("");
  const [savedImage, setSavedImage] = useState("");
  const [savedImageSize, setSavedImageSize] = useState<number | null>(null);
  const [savedImageSizeFailed, setSavedImageSizeFailed] = useState(false);
  const [savedTitle, setSavedTitle] = useState("");
  const [savedSlug, setSavedSlug] = useState("");
  const [fileKey, setFileKey] = useState(0);
  const {
    register,
    control,
    handleSubmit,
    reset,
    setValue,
    formState: { errors, isSubmitting, isValid, isDirty },
  } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { title: "", subtitle: "", description: "", faqs: [] },
    mode: "onChange",
  });
  const { fields, append, remove, move } = useFieldArray({ control, name: "faqs" });
  const description = useWatch({ control, name: "description" });
  const title = useWatch({ control, name: "title" });
  const faqSensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  useEffect(() => {
    if (calibrationId || pathname !== "/dashboard/calibrations/new") return;
    const frame = requestAnimationFrame(() => {
      reset({ title: "", subtitle: "", description: "", faqs: [] });
      setImage(null);
      setPreview("");
      setImageError("");
      setPageError("");
      setSavedImage("");
      setSavedImageSize(null);
      setSavedImageSizeFailed(false);
      setSavedTitle("");
      setSavedSlug("");
      setFileKey((key) => key + 1);
    });
    return () => cancelAnimationFrame(frame);
  }, [calibrationId, pathname, reset]);

  useEffect(() => {
    if (!calibrationId) return;
    let active = true;
    void fetch(`/api/admin/calibrations/${calibrationId}`, { cache: "no-store" })
      .then(async (response) => {
        if (!response.ok) throw new Error("Não foi possível carregar esta calibração.");
        return (await response.json()) as Calibration;
      })
      .then((calibration) => {
        if (!active) return;
        reset({
          title: calibration.title,
          subtitle: calibration.subtitle,
          description: calibration.description,
          faqs: calibration.faqs.map(({ question, answer }) => ({ question, answer })),
        });
        setSavedTitle(calibration.title);
        setSavedSlug(calibration.slug);
        setSavedImage(
          `/api/admin${calibration.image}?v=${encodeURIComponent(calibration.updatedAt)}`,
        );
      })
      .catch((cause: unknown) => {
        if (active)
          setPageError(cause instanceof Error ? cause.message : "Falha ao carregar calibração.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [calibrationId, reset]);

  useEffect(() => {
    if (!savedImage) return;
    let active = true;
    void fetch(savedImage, { cache: "no-store" })
      .then(async (response) => {
        if (!response.ok) throw new Error("Não foi possível obter o tamanho da imagem.");
        return await response.blob();
      })
      .then((blob) => {
        if (active) setSavedImageSize(blob.size);
      })
      .catch(() => {
        if (active) setSavedImageSizeFailed(true);
      });
    return () => {
      active = false;
    };
  }, [savedImage]);

  useEffect(
    () => () => {
      if (preview.startsWith("blob:")) URL.revokeObjectURL(preview);
    },
    [preview],
  );
  function chooseImage(file: File | null) {
    setPageError("");
    setImageError("");
    setSavedImageSizeFailed(false);
    if (file && !TYPES.includes(file.type)) {
      setImage(null);
      setPreview("");
      setImageError("Selecione uma imagem JPEG, PNG ou WebP.");
      setFileKey((key) => key + 1);
      return;
    }
    if (file && file.size > MAX_SIZE) {
      setImage(null);
      setPreview("");
      setImageError("A imagem deve ter no máximo 5 MB.");
      setFileKey((key) => key + 1);
      return;
    }
    if (preview.startsWith("blob:")) URL.revokeObjectURL(preview);
    setImage(file);
    setPreview(file ? URL.createObjectURL(file) : "");
  }
  function formatFileSize(bytes: number) {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  }
  async function submit(values: Values) {
    setPageError("");
    if (!calibrationId && !image) {
      setImageError("Selecione uma imagem.");
      return;
    }
    const formData = new FormData();
    formData.set("title", values.title);
    formData.set("subtitle", values.subtitle);
    formData.set("description", values.description);
    formData.set("faqs", JSON.stringify(values.faqs));
    if (image) formData.set("image", image);
    try {
      const response = await fetch(
        calibrationId ? `/api/admin/calibrations/${calibrationId}` : "/api/admin/calibrations",
        { method: calibrationId ? "PATCH" : "POST", body: formData },
      );
      if (!response.ok) {
        const body = (await response.json().catch(() => null)) as {
          message?: string | string[];
        } | null;
        const message = Array.isArray(body?.message)
          ? body.message.join(" ")
          : (body?.message ?? "Não foi possível salvar a calibração.");
        setPageError(message);
        toast.error(message);
        return;
      }
      toast.success(
        calibrationId ? "Calibração atualizada com sucesso." : "Calibração criada com sucesso.",
      );
      startNavigationLoader();
      router.push("/dashboard/calibrations");
      router.refresh();
    } catch {
      const message = "O serviço está temporariamente indisponível. Tente novamente.";
      setPageError(message);
      toast.error(message);
    }
  }

  function reorderFaqs(event: DragEndEvent) {
    if (!event.over || event.active.id === event.over.id) return;
    const from = fields.findIndex(({ id }) => id === event.active.id);
    const to = fields.findIndex(({ id }) => id === event.over?.id);
    if (from >= 0 && to >= 0) move(from, to);
  }

  if (loading) return <FullPageLoader />;
  return (
    <section className="w-full space-y-5">
      <header>
        <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">
          {calibrationId ? "Editar calibração" : "Nova calibração"}
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          Gerencie as informações, a imagem e as perguntas frequentes.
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
          <Field label="Título" id="calibration-title" error={errors.title?.message}>
            <input
              id="calibration-title"
              maxLength={200}
              {...register("title")}
              aria-invalid={Boolean(errors.title)}
              className="focus:border-brand-500 mt-2 h-11 w-full rounded-lg border border-gray-300 bg-transparent px-3 text-sm dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300"
            />
          </Field>
          <p className="mt-1 text-xs text-gray-500" aria-live="polite">
            Slug:{" "}
            <span className="text-brand-600 dark:text-brand-400 font-medium">
              {calibrationId && title === savedTitle ? savedSlug : slugFromTitle(title ?? "")}
            </span>{" "}
            <span>(pode receber um número se já existir)</span>
          </p>
        </div>
        <Field label="Subtítulo" id="calibration-subtitle" error={errors.subtitle?.message}>
          <input
            id="calibration-subtitle"
            maxLength={300}
            {...register("subtitle")}
            aria-invalid={Boolean(errors.subtitle)}
            className="focus:border-brand-500 mt-2 h-11 w-full rounded-lg border border-gray-300 bg-transparent px-3 text-sm dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300"
          />
        </Field>
        <div>
          <label
            htmlFor="calibration-description"
            className="mb-2 block text-sm font-medium text-gray-900 dark:text-gray-300"
          >
            Descrição<span className="text-red-500">*</span>
          </label>
          <Editor
            key={theme}
            apiKey={process.env.NEXT_PUBLIC_TINYMCE_API_KEY || "no-api-key"}
            value={description}
            onEditorChange={(value) =>
              setValue("description", value, { shouldDirty: true, shouldValidate: true })
            }
            init={{
              height: 320,
              menubar: false,
              plugins: "lists link table code",
              toolbar:
                "undo redo | blocks | bold italic underline | forecolor backcolor | alignleft aligncenter alignright | bullist numlist | link table | removeformat | code",
              branding: false,
              skin: theme === "dark" ? "oxide-dark" : "oxide",
              content_css: theme === "dark" ? "dark" : "default",
            }}
          />
          {errors.description && (
            <span role="alert" className="mt-1 block text-xs text-red-600">
              {errors.description.message}
            </span>
          )}
        </div>
        <div>
          <label
            htmlFor="calibration-image"
            className="block text-sm font-medium text-gray-900 dark:text-gray-300"
          >
            Imagem
            {calibrationId ? (
              <span className="text-gray-500"> (opcional)</span>
            ) : (
              <span className="text-red-500">*</span>
            )}
          </label>
          <div className="mt-2 grid gap-5 lg:grid-cols-[minmax(220px,320px)_minmax(0,1fr)]">
            <div className="order-1 min-w-0 lg:order-2">
              <FileInput
                key={fileKey}
                id="calibration-image"
                accept="image/jpeg,image/png,image/webp"
                aria-invalid={Boolean(imageError)}
                aria-describedby="calibration-image-help calibration-image-error"
                onChange={(event) => chooseImage(event.currentTarget.files?.[0] ?? null)}
              />
              <p id="calibration-image-help" className="mt-2 text-xs text-gray-500">
                JPEG, PNG ou WebP; máximo de 5 MB.{" "}
                {calibrationId ? "Deixe vazio para manter a imagem atual." : ""}
              </p>
              {imageError && (
                <p id="calibration-image-error" role="alert" className="mt-1 text-xs text-red-600">
                  {imageError}
                </p>
              )}
              {image ? (
                <div className="mt-3 rounded-lg border border-gray-200 bg-gray-50 p-3 text-sm dark:border-gray-700 dark:bg-gray-900">
                  <p className="font-medium break-all text-gray-800 dark:text-white">
                    {image.name}
                  </p>
                  <p className="mt-1 text-xs text-gray-500">
                    Nova imagem · {formatFileSize(image.size)}
                  </p>
                </div>
              ) : savedImage ? (
                <div className="mt-3 rounded-lg border border-gray-200 bg-gray-50 p-3 text-sm dark:border-gray-700 dark:bg-gray-900">
                  <p className="font-medium text-gray-800 dark:text-white">Imagem atual</p>
                  <p className="mt-1 text-xs text-gray-500">
                    {savedImageSize !== null
                      ? formatFileSize(savedImageSize)
                      : savedImageSizeFailed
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
                  {image ? "Nova imagem" : savedImage ? "Imagem atual" : "Sem imagem"}
                </span>
              </div>
              <div className="flex aspect-[4/3] w-full max-w-[320px] items-center justify-center overflow-hidden rounded-xl border border-gray-200 bg-gray-50 p-3 dark:border-gray-700 dark:bg-gray-900">
                {preview || savedImage ? (
                  <img
                    src={preview || savedImage}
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
          <legend className="text-sm font-medium text-gray-900 dark:text-gray-300">
            Perguntas frequentes
          </legend>
          <DndContext
            sensors={faqSensors}
            collisionDetection={closestCenter}
            onDragEnd={reorderFaqs}
          >
            <SortableContext
              items={fields.map(({ id }) => id)}
              strategy={verticalListSortingStrategy}
            >
              {fields.map((field, index) => (
                <SortableFaq
                  key={field.id}
                  id={field.id}
                  index={index}
                  onRemove={() => remove(index)}
                >
                  <Field
                    label={`Pergunta ${index + 1}`}
                    id={`faq-question-${index}`}
                    error={errors.faqs?.[index]?.question?.message}
                  >
                    <input
                      id={`faq-question-${index}`}
                      {...register(`faqs.${index}.question`)}
                      className="focus:border-brand-500 mt-2 h-11 w-full rounded-lg border border-gray-300 bg-transparent px-3 text-sm dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300"
                    />
                  </Field>
                  <div>
                    <label
                      htmlFor={`faq-answer-${index}`}
                      className="mb-2 block text-sm font-medium text-gray-900 dark:text-gray-300"
                    >
                      Resposta<span className="text-red-500">*</span>
                    </label>
                    <Controller
                      control={control}
                      name={`faqs.${index}.answer`}
                      render={({ field: answerField }) => (
                        <Editor
                          key={`${theme}-${field.id}`}
                          id={`faq-answer-${index}`}
                          apiKey={process.env.NEXT_PUBLIC_TINYMCE_API_KEY || "no-api-key"}
                          value={answerField.value ?? ""}
                          onEditorChange={(value) => answerField.onChange(value)}
                          onBlur={answerField.onBlur}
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
                      )}
                    />
                    {errors.faqs?.[index]?.answer && (
                      <span role="alert" className="mt-1 block text-xs text-red-600">
                        {errors.faqs[index]?.answer?.message}
                      </span>
                    )}
                  </div>
                </SortableFaq>
              ))}
            </SortableContext>
          </DndContext>
          <button
            type="button"
            onClick={() => append({ question: "", answer: "" })}
            className="rounded-lg border border-gray-300 px-3 py-2 text-sm font-medium hover:bg-gray-50 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-white/5"
          >
            Adicionar pergunta
          </button>
        </fieldset>
        <div className="flex justify-end gap-3">
          <button
            type="button"
            disabled={isSubmitting}
            onClick={() => {
              startNavigationLoader();
              router.push("/dashboard/calibrations");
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
              Boolean(imageError) ||
              (calibrationId ? !isDirty && !image : !image)
            }
            className="bg-brand-500 rounded-lg px-4 py-2.5 font-medium text-white disabled:opacity-60"
          >
            {isSubmitting ? "Salvando…" : "Salvar calibração"}
          </button>
        </div>
      </form>
    </section>
  );
}

function Field({
  label,
  id,
  error,
  children,
}: {
  label: string;
  id: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium text-gray-900 dark:text-gray-300">
        {label}
        <span aria-hidden="true" className="text-red-500">
          *
        </span>
      </label>
      {children}
      {error && (
        <p role="alert" className="mt-1 text-xs text-red-600">
          {error}
        </p>
      )}
    </div>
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

function SortableFaq({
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
        opacity: isDragging ? 0.9 : 1,
      }}
      className={`space-y-3 rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-white/3 ${isDragging ? "ring-brand-500/30 shadow-lg ring-1" : ""}`}
    >
      <div className="flex items-center justify-between gap-3 border-b border-gray-100 pb-3 dark:border-gray-800">
        <div className="flex items-center gap-2">
          <button
            ref={setActivatorNodeRef}
            type="button"
            {...attributes}
            {...listeners}
            aria-label={`Arraste para reordenar pergunta ${index + 1}`}
            title="Arraste para reorganizar"
            className="focus-visible:ring-brand-500 cursor-grab touch-none rounded px-2 text-xl leading-none text-gray-400 hover:bg-gray-100 hover:text-gray-700 focus-visible:ring-2 active:cursor-grabbing dark:hover:bg-white/10 dark:hover:text-white"
          >
            ⠿
          </button>
          <span className="text-sm font-semibold text-gray-800 dark:text-white">
            Pergunta {index + 1}
          </span>
        </div>
        <button
          type="button"
          onClick={onRemove}
          className="rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-sm font-medium text-red-700 transition hover:bg-red-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600 dark:border-red-900 dark:bg-red-950/30 dark:text-red-300 dark:hover:bg-red-950/60"
        >
          Remover pergunta
        </button>
      </div>
      {children}
    </section>
  );
}

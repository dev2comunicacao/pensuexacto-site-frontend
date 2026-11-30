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

const schema = z.object({
  title: z.string().trim().min(1, "Informe o título.").max(200, "Use no máximo 200 caracteres."),
  subtitle: z.string().trim().min(1, "Informe o subtítulo.").max(300, "Use no máximo 300 caracteres."),
  content: z.string().trim().min(1, "Informe o conteúdo do depoimento."),
});
type Values = z.infer<typeof schema>;
type Testimonial = Values & { id: string; imageUrl: string; updatedAt: string };
const allowed = ["image/jpeg", "image/png", "image/webp"];
const Editor = dynamic(() => import("@tinymce/tinymce-react").then((module) => module.Editor), {
  ssr: false,
  loading: () => <div role="status" className="h-[420px] rounded-lg border border-gray-300 bg-gray-50 dark:bg-gray-900">Carregando editor…</div>,
});

function formatFileSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export default function TestimonialForm({ testimonialId }: { testimonialId?: string }) {
  const router = useRouter();
  const { theme } = useTheme();
  const [loading, setLoading] = useState(Boolean(testimonialId));
  const [pageError, setPageError] = useState("");
  const [image, setImage] = useState<File | null>(null);
  const [imageError, setImageError] = useState("");
  const [currentImage, setCurrentImage] = useState("");
  const [currentImageSize, setCurrentImageSize] = useState<number | null>(null);
  const [currentImageSizeFailed, setCurrentImageSizeFailed] = useState(false);
  const [selectedPreview, setSelectedPreview] = useState("");
  const previewRef = useRef("");
  const [inputKey, setInputKey] = useState(0);
  const { register, handleSubmit, reset, setValue, control, formState: { errors, isSubmitting, isValid } } = useForm<Values>({
    resolver: zodResolver(schema), defaultValues: { title: "", subtitle: "", content: "" }, mode: "onChange",
  });
  const content = useWatch({ control, name: "content" });
  const preview = selectedPreview || currentImage;

  useEffect(() => () => { if (previewRef.current) URL.revokeObjectURL(previewRef.current); }, []);

  useEffect(() => {
    if (testimonialId) return;
    return () => {
      reset({ title: "", subtitle: "", content: "" });
      setImage(null);
      setSelectedPreview("");
      setInputKey((key) => key + 1);
      if (previewRef.current) URL.revokeObjectURL(previewRef.current);
      previewRef.current = "";
    };
  }, [testimonialId, reset]);

  useEffect(() => {
    if (!testimonialId) return;
    let active = true;
    void fetch(`/api/admin/testimonials/${testimonialId}`, { cache: "no-store" }).then(async (response) => {
      if (!response.ok) throw new Error("Não foi possível carregar este depoimento.");
      return await response.json() as Testimonial;
    }).then((item) => {
      if (!active) return;
      setValue("title", item.title); setValue("subtitle", item.subtitle); setValue("content", item.content);
      setCurrentImage(`/api/admin${item.imageUrl}?v=${encodeURIComponent(item.updatedAt)}`);
    }).catch((cause: unknown) => { if (active) setPageError(cause instanceof Error ? cause.message : "Falha ao carregar o depoimento."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [testimonialId, setValue]);

  useEffect(() => {
    if (!currentImage) return;
    let active = true;
    void fetch(currentImage, { cache: "no-store" }).then(async (response) => {
      if (!response.ok) throw new Error("Could not load image size");
      return await response.blob();
    }).then((blob) => { if (active) setCurrentImageSize(blob.size); })
      .catch(() => { if (active) setCurrentImageSizeFailed(true); });
    return () => { active = false; };
  }, [currentImage]);

  function selectImage(file: File | null) {
    if (previewRef.current) URL.revokeObjectURL(previewRef.current);
    setImageError(""); setPageError("");
    if (file && !allowed.includes(file.type)) { setImage(null); setSelectedPreview(""); previewRef.current = ""; setImageError("Selecione uma imagem JPEG, PNG ou WebP."); setInputKey((key) => key + 1); return; }
    if (file && file.size > 5 * 1024 * 1024) { setImage(null); setSelectedPreview(""); previewRef.current = ""; setImageError("A imagem deve ter no máximo 5 MB."); setInputKey((key) => key + 1); return; }
    setImage(file);
    const objectUrl = file ? URL.createObjectURL(file) : "";
    previewRef.current = objectUrl;
    setSelectedPreview(objectUrl);
  }

  async function submit(values: Values) {
    setPageError("");
    if (!testimonialId && !image) { setImageError("Selecione uma imagem para o depoimento."); return; }
    const payload = new FormData();
    payload.set("title", values.title); payload.set("subtitle", values.subtitle); payload.set("content", values.content);
    if (image) payload.set("image", image);
    try {
      const response = await fetch(testimonialId ? `/api/admin/testimonials/${testimonialId}` : "/api/admin/testimonials", { method: testimonialId ? "PATCH" : "POST", body: payload });
      if (!response.ok) { setPageError(response.status === 413 ? "A imagem excede o limite de 5 MB." : "Confira os campos e tente salvar novamente."); return; }
      toast.success(testimonialId ? "Depoimento atualizado com sucesso." : "Depoimento criado com sucesso.");
      if (!testimonialId) reset({ title: "", subtitle: "", content: "" });
      startNavigationLoader(); router.push("/dashboard/testimonials"); router.refresh();
    } catch { setPageError("O serviço está temporariamente indisponível. Tente novamente."); }
  }

  if (loading) return <FullPageLoader />;
  return <section className="w-full space-y-5">
    <header><h1 className="text-2xl font-semibold text-gray-900 dark:text-white">{testimonialId ? "Editar depoimento" : "Novo depoimento"}</h1><p className="mt-1 text-sm text-gray-500">Informe os dados do depoimento.</p></header>
    {pageError && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{pageError}</p>}
    <form noValidate onSubmit={handleSubmit(submit)} className="w-full space-y-5 rounded-xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-white/3">
      {(["title", "subtitle"] as const).map((name) => <div key={name}>
        <label htmlFor={`testimonial-${name}`} className="block text-sm font-medium text-gray-900 dark:text-white">{name === "title" ? "Título" : "Subtítulo"}<span aria-hidden="true" className="text-red-500">*</span></label>
        <input id={`testimonial-${name}`} maxLength={name === "title" ? 200 : 300} aria-invalid={Boolean(errors[name])} aria-describedby={errors[name] ? `testimonial-${name}-error` : undefined} {...register(name)} className="mt-2 h-11 w-full rounded-lg border border-gray-300 bg-transparent px-3 text-sm outline-none focus:border-brand-500 aria-invalid:border-red-500 dark:border-gray-700 dark:bg-gray-900" />
        {errors[name] && <p id={`testimonial-${name}-error`} role="alert" className="mt-1 text-xs text-red-600">{errors[name]?.message}</p>}
      </div>)}
      <div><label htmlFor="testimonial-content" className="mb-2 block text-sm font-medium text-gray-900 dark:text-white">Conteúdo<span aria-hidden="true" className="text-red-500">*</span></label>
        <Editor key={theme} apiKey={process.env.NEXT_PUBLIC_TINYMCE_API_KEY || "no-api-key"} value={content} onEditorChange={(value) => setValue("content", value, { shouldDirty: true, shouldValidate: true })} init={{ height: 420, menubar: false, plugins: "lists link image table code", skin: theme === "dark" ? "oxide-dark" : "oxide", content_css: theme === "dark" ? "dark" : "default", toolbar: "undo redo | blocks | bold italic underline | forecolor backcolor | alignleft aligncenter alignright | bullist numlist | link image | removeformat | code", branding: false }} />
        {errors.content && <p id="testimonial-content-error" role="alert" className="mt-1 text-xs text-red-600">{errors.content.message}</p>}
      </div>
      <div><label htmlFor="testimonial-image" className="block text-sm font-medium text-gray-900 dark:text-white">Imagem{!testimonialId && <span aria-hidden="true" className="text-red-500">*</span>}</label>
        <div className="mt-2 grid gap-5 lg:grid-cols-[minmax(220px,320px)_minmax(0,1fr)]">
          <div className="min-w-0 lg:order-2">
            <FileInput key={inputKey} id="testimonial-image" accept="image/jpeg,image/png,image/webp" aria-invalid={Boolean(imageError)} aria-describedby="testimonial-image-help testimonial-image-error" onChange={(event) => selectImage(event.currentTarget.files?.[0] ?? null)} />
            <p id="testimonial-image-help" className="mt-2 text-xs text-gray-500">JPEG, PNG ou WebP; máximo de 5 MB. {testimonialId ? "Deixe vazio para manter a imagem atual." : ""}</p>
            {imageError && <p id="testimonial-image-error" role="alert" className="mt-1 text-xs text-red-600">{imageError}</p>}
            {image ? <div className="mt-3 rounded-lg border border-gray-200 bg-gray-50 p-3 text-sm dark:border-gray-700 dark:bg-gray-900"><p className="break-all font-medium text-gray-800 dark:text-white">{image.name}</p><p className="mt-1 text-xs text-gray-500">Nova imagem · {formatFileSize(image.size)}</p></div> : currentImage ? <div className="mt-3 rounded-lg border border-gray-200 bg-gray-50 p-3 text-sm dark:border-gray-700 dark:bg-gray-900"><p className="font-medium text-gray-800 dark:text-white">Imagem atual</p><p className="mt-1 text-xs text-gray-500">{currentImageSize !== null ? formatFileSize(currentImageSize) : currentImageSizeFailed ? "Tamanho indisponível." : "Obtendo tamanho…"}</p></div> : <p className="mt-3 text-xs text-gray-500">Nenhuma imagem selecionada.</p>}
          </div>
          <div className="min-w-0 lg:order-1"><div className="mb-2 flex items-center justify-between gap-2"><span className="text-sm font-medium text-gray-900 dark:text-white">Pré-visualização</span><span className="text-xs text-gray-500">{image ? "Nova imagem" : currentImage ? "Imagem atual" : "Sem imagem"}</span></div><div className="flex aspect-[4/3] w-full max-w-[320px] items-center justify-center overflow-hidden rounded-xl border border-gray-200 bg-gray-50 p-3 dark:border-gray-700 dark:bg-gray-900">{preview ? <img src={preview} alt={image ? "Pré-visualização da nova imagem" : "Pré-visualização da imagem atual"} width={640} height={480} className="h-auto max-h-full w-auto max-w-full rounded-lg object-contain" /> : <p className="max-w-56 text-center text-sm text-gray-400">A pré-visualização da imagem aparecerá aqui.</p>}</div></div>
        </div>
      </div>
      <div className="flex justify-end gap-3 pt-1"><button type="button" disabled={isSubmitting} onClick={() => { startNavigationLoader(); router.push("/dashboard/testimonials"); }} className="rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-medium">Cancelar</button><button type="submit" disabled={isSubmitting || !isValid || Boolean(imageError) || (!testimonialId && !image)} className="rounded-lg bg-brand-500 px-4 py-2.5 text-sm font-medium text-white disabled:cursor-not-allowed disabled:opacity-50">{isSubmitting ? "Salvando…" : "Salvar depoimento"}</button></div>
    </form>
  </section>;
}

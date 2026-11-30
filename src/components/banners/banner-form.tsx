"use client";

import FullPageLoader from "@/components/common/full-page-loader";
import { FileInput } from "@/components/ui/file-input";
import { usePathname, useRouter } from "@/i18n/navigation";
import { startNavigationLoader } from "@/lib/navigation-loader";
import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { toast } from "sonner";

const schema = z.object({
  title: z.string().trim().min(1, "Informe o título.").max(200, "Use no máximo 200 caracteres."),
  link: z.string().trim().max(2048, "O link é muito longo.").refine((value) => value === "" || (/^https?:\/\//i.test(value) && z.string().url().safeParse(value).success), "Informe um link HTTP ou HTTPS válido."),
});
type Values = z.infer<typeof schema>;
type BannerResponse = Values & { id: string; image: string; updatedAt: string };
const MAX_SIZE = 5 * 1024 * 1024;
const TYPES = ["image/jpeg", "image/png", "image/webp"];

export default function BannerForm({ bannerId }: { bannerId?: string }) {
  const pathname = usePathname();
  const router = useRouter();
  const [loading, setLoading] = useState(Boolean(bannerId));
  const [pageError, setPageError] = useState("");
  const [imageError, setImageError] = useState("");
  const [image, setImage] = useState<File | null>(null);
  const [preview, setPreview] = useState("");
  const [savedImage, setSavedImage] = useState("");
  const [savedImageSize, setSavedImageSize] = useState<number | null>(null);
  const [savedImageSizeFailed, setSavedImageSizeFailed] = useState(false);
  const [imageKey, setImageKey] = useState(0);
  const { register, handleSubmit, reset, formState: { errors, isSubmitting, isValid, isDirty } } = useForm<Values>({ resolver: zodResolver(schema), defaultValues: { title: "", link: "" }, mode: "onChange" });

  useEffect(() => {
    if (bannerId || pathname !== "/dashboard/banners/new") return;
    return () => {
      reset({ title: "", link: "" });
      setImage(null);
      setPreview("");
      setImageError("");
      setPageError("");
      setImageKey((key) => key + 1);
    };
  }, [bannerId, pathname, reset]);

  useEffect(() => {
    if (!bannerId) return;
    let active = true;
    void fetch(`/api/admin/banners/${bannerId}`, { cache: "no-store" }).then(async (response) => {
      if (!response.ok) throw new Error("Não foi possível carregar este banner.");
      return await response.json() as BannerResponse;
    }).then((banner) => {
      if (!active) return;
      reset({ title: banner.title, link: banner.link ?? "" });
      setSavedImage(`/api/admin${banner.image}?v=${encodeURIComponent(banner.updatedAt)}`);
    }).catch((cause: unknown) => { if (active) setPageError(cause instanceof Error ? cause.message : "Falha ao carregar o banner."); }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [bannerId, reset]);

  useEffect(() => {
    if (!savedImage) return;
    let active = true;
    void fetch(savedImage, { cache: "no-store" })
      .then(async (response) => {
        if (!response.ok) throw new Error("Não foi possível obter o tamanho da imagem.");
        return await response.blob();
      })
      .then((blob) => { if (active) setSavedImageSize(blob.size); })
      .catch(() => { if (active) setSavedImageSizeFailed(true); });
    return () => { active = false; };
  }, [savedImage]);

  function formatFileSize(bytes: number) {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  }

  function chooseImage(file: File | null) {
    setPageError(""); setImageError("");
    if (file && !TYPES.includes(file.type)) { setImage(null); setPreview(""); setImageError("Selecione uma imagem JPEG, PNG ou WebP."); setImageKey((k) => k + 1); return; }
    if (file && file.size > MAX_SIZE) { setImage(null); setPreview(""); setImageError("A imagem deve ter no máximo 5 MB."); setImageKey((k) => k + 1); return; }
    if (preview.startsWith("blob:")) URL.revokeObjectURL(preview);
    setImage(file);
    setPreview(file ? URL.createObjectURL(file) : "");
  }
  useEffect(() => () => { if (preview.startsWith("blob:")) URL.revokeObjectURL(preview); }, [preview]);

  async function submit(values: Values) {
    setPageError("");
    if (!bannerId && !image) { setImageError("Selecione uma imagem para o banner."); return; }
    const data = new FormData(); data.set("title", values.title); if (values.link.trim()) data.set("link", values.link.trim()); if (image) data.set("image", image);
    try {
      const response = await fetch(bannerId ? `/api/admin/banners/${bannerId}` : "/api/admin/banners", { method: bannerId ? "PATCH" : "POST", body: data });
      if (!response.ok) {
        const messages: Record<number, string> = { 400: "Confira os campos e a imagem enviados.", 401: "Sua sessão expirou. Entre novamente.", 403: "Você não tem permissão para gerenciar banners.", 404: "Este banner não foi encontrado.", 413: "A imagem excede o limite de 5 MB." };
        setPageError(messages[response.status] ?? "Não foi possível salvar o banner. Tente novamente."); return;
      }
      toast.success(bannerId ? "Banner atualizado com sucesso." : "Banner criado com sucesso.");
      if (!bannerId) { reset({ title: "", link: "" }); setImage(null); setPreview(""); setImageKey((k) => k + 1); }
      startNavigationLoader(); router.push("/dashboard/banners"); router.refresh();
    } catch { setPageError("O serviço está temporariamente indisponível. Tente novamente."); }
  }

  if (loading) return <FullPageLoader />;
  return <section className="w-full space-y-5"><header><h1 className="text-2xl font-semibold text-gray-900 dark:text-white">{bannerId ? "Editar banner" : "Novo banner"}</h1><p className="mt-1 text-sm text-gray-500">Informe o título, o destino e a imagem promocional.</p></header>{pageError && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{pageError}</p>}
    <form noValidate onSubmit={handleSubmit(submit)} className="w-full space-y-5 rounded-xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-white/3">
      <div><label htmlFor="banner-title" className="block text-sm font-medium text-gray-900 dark:text-white">Título<span aria-hidden="true" className="text-red-500">*</span></label><input id="banner-title" maxLength={200} aria-invalid={Boolean(errors.title)} aria-describedby={errors.title ? "banner-title-error" : undefined} {...register("title")} className="mt-2 h-11 w-full rounded-lg border border-gray-300 bg-transparent px-3 text-sm focus:border-brand-500 dark:border-gray-700 dark:bg-gray-900" />{errors.title && <p id="banner-title-error" role="alert" className="mt-1 text-xs text-red-600">{errors.title.message}</p>}</div>
      <div><label htmlFor="banner-link" className="block text-sm font-medium text-gray-900 dark:text-white">Link de destino <span className="text-gray-500">(opcional)</span></label><input id="banner-link" type="url" maxLength={2048} placeholder="https://exemplo.com" aria-invalid={Boolean(errors.link)} aria-describedby={errors.link ? "banner-link-error" : undefined} {...register("link")} className="mt-2 h-11 w-full rounded-lg border border-gray-300 bg-transparent px-3 text-sm focus:border-brand-500 dark:border-gray-700 dark:bg-gray-900" />{errors.link && <p id="banner-link-error" role="alert" className="mt-1 text-xs text-red-600">{errors.link.message}</p>}</div>
      <div><label htmlFor="banner-image" className="block text-sm font-medium text-gray-900 dark:text-white">Imagem{bannerId ? <span className="text-gray-500"> (opcional)</span> : <span aria-hidden="true" className="text-red-500">*</span>}</label><div className="mt-2 grid gap-5 lg:grid-cols-[320px_minmax(0,1fr)]"><div className="min-w-0"><div className="mb-2 flex items-center justify-between gap-2"><span className="text-sm font-medium text-gray-900 dark:text-white">Pré-visualização</span><span className="text-xs text-gray-500">{image ? "Nova imagem" : savedImage ? "Imagem atual" : "Sem imagem"}</span></div><div className="flex aspect-[4/3] w-full items-center justify-center overflow-hidden rounded-xl border border-gray-200 bg-gray-50 p-3 dark:border-gray-700 dark:bg-gray-900">{preview || savedImage ? <img src={preview || savedImage} alt={image ? "Pré-visualização da nova imagem" : "Pré-visualização da imagem atual"} className="h-full w-full rounded-lg object-contain" /> : <p className="max-w-56 text-center text-sm text-gray-400">A pré-visualização da imagem aparecerá aqui.</p>}</div></div><div className="min-w-0"><FileInput key={imageKey} id="banner-image" accept="image/jpeg,image/png,image/webp" aria-invalid={Boolean(imageError)} aria-describedby="banner-image-help banner-image-error" onChange={(event) => chooseImage(event.currentTarget.files?.[0] ?? null)} /><p id="banner-image-help" className="mt-2 text-xs text-gray-500">JPEG, PNG ou WebP; máximo de 5 MB. {bannerId ? "Deixe vazio para manter a imagem atual." : ""}</p>{imageError && <p id="banner-image-error" role="alert" className="mt-1 text-xs text-red-600">{imageError}</p>}{image ? <div className="mt-3 rounded-lg border border-gray-200 bg-gray-50 p-3 text-sm dark:border-gray-700 dark:bg-gray-900"><p className="break-all font-medium text-gray-800 dark:text-white">{image.name}</p><p className="mt-1 text-xs text-gray-500">Nova imagem · {formatFileSize(image.size)}</p></div> : savedImage ? <div className="mt-3 rounded-lg border border-gray-200 bg-gray-50 p-3 text-sm dark:border-gray-700 dark:bg-gray-900"><p className="font-medium text-gray-800 dark:text-white">Imagem atual</p><p className="mt-1 text-xs text-gray-500">{savedImageSize !== null ? formatFileSize(savedImageSize) : savedImageSizeFailed ? "Tamanho indisponível." : "Obtendo tamanho…"}</p></div> : <p className="mt-3 text-xs text-gray-500">Nenhum arquivo escolhido.</p>}</div></div></div>
      <div className="flex justify-end gap-3"><button type="button" disabled={isSubmitting} onClick={() => { startNavigationLoader(); router.push("/dashboard/banners"); }} className="form-cancel-button rounded-lg border border-gray-300 px-4 py-2.5">Cancelar</button><button type="submit" disabled={isSubmitting || !isValid || Boolean(imageError) || (bannerId ? !isDirty && !image : !image)} className="bg-brand-500 rounded-lg px-4 py-2.5 font-medium text-white disabled:opacity-60">{isSubmitting ? "Salvando…" : "Salvar banner"}</button></div>
    </form>
  </section>;
}

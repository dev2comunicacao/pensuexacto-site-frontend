"use client";

import FullPageLoader from "@/components/common/full-page-loader";
import { FileInput } from "@/components/ui/file-input";
import { usePathname, useRouter } from "@/i18n/navigation";
import { startNavigationLoader } from "@/lib/navigation-loader";
import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

const schema = z.object({
  title: z.string().trim().min(1, "Informe o título.").max(200, "Use no máximo 200 caracteres."),
  link: z.string().trim().max(2048, "O link é muito longo.").refine((value) => value === "" || (/^https?:\/\//i.test(value) && z.string().url().safeParse(value).success), "Informe um link HTTP ou HTTPS válido."),
});
type Values = z.infer<typeof schema>;
type PartnerResponse = Values & { id: string; image: string; updatedAt: string };
const MAX_SIZE = 5 * 1024 * 1024;
const TYPES = ["image/jpeg", "image/png", "image/webp"];

export default function PartnerForm({ partnerId }: { partnerId?: string }) {
  const router = useRouter(); const pathname = usePathname();
  const [loading, setLoading] = useState(Boolean(partnerId)); const [error, setError] = useState(""); const [imageError, setImageError] = useState(""); const [image, setImage] = useState<File | null>(null); const [preview, setPreview] = useState(""); const [savedImage, setSavedImage] = useState(""); const [savedImageSize, setSavedImageSize] = useState<number | null>(null); const [savedImageSizeFailed, setSavedImageSizeFailed] = useState(false); const [fileKey, setFileKey] = useState(0);
  const { register, handleSubmit, reset, formState: { errors, isSubmitting, isValid, isDirty } } = useForm<Values>({ resolver: zodResolver(schema), defaultValues: { title: "", link: "" }, mode: "onChange" });
  useEffect(() => {
    if (!partnerId) return;
    let active = true;
    void fetch(`/api/admin/partners/${partnerId}`, { cache: "no-store" }).then(async (response) => { if (!response.ok) throw new Error("Não foi possível carregar este parceiro."); return await response.json() as PartnerResponse; }).then((item) => { if (active) { reset({ title: item.title, link: item.link ?? "" }); setSavedImage(`/api/admin${item.image}?v=${encodeURIComponent(item.updatedAt)}`); setSavedImageSize(null); setSavedImageSizeFailed(false); setImage(null); setPreview(""); setImageError(""); setFileKey((key) => key + 1); } }).catch((cause: unknown) => { if (active) setError(cause instanceof Error ? cause.message : "Falha ao carregar o parceiro."); }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [partnerId, reset]);
  useEffect(() => {
    if (!savedImage) return;
    let active = true;
    void fetch(savedImage, { cache: "no-store" }).then(async (response) => { if (!response.ok) throw new Error("Não foi possível obter o tamanho da imagem."); return await response.blob(); }).then((blob) => { if (active) setSavedImageSize(blob.size); }).catch(() => { if (active) setSavedImageSizeFailed(true); });
    return () => { active = false; };
  }, [savedImage]);
  function formatFileSize(bytes: number) {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  }
  useEffect(() => { if (partnerId || pathname !== "/dashboard/partners/new") return; return () => { reset({ title: "", link: "" }); setImage(null); setPreview(""); setImageError(""); setError(""); setFileKey((key) => key + 1); }; }, [partnerId, pathname, reset]);
  useEffect(() => () => { if (preview.startsWith("blob:")) URL.revokeObjectURL(preview); }, [preview]);
  function choose(file: File | null) {
    setError(""); setImageError("");
    if (file && !TYPES.includes(file.type)) { setImage(null); setImageError("Selecione uma imagem JPEG, PNG ou WebP."); setFileKey((key) => key + 1); return; }
    if (file && file.size > MAX_SIZE) { setImage(null); setImageError("A imagem deve ter no máximo 5 MB."); setFileKey((key) => key + 1); return; }
    if (preview.startsWith("blob:")) URL.revokeObjectURL(preview);
    setImage(file); setPreview(file ? URL.createObjectURL(file) : "");
  }
  async function submit(values: Values) {
    setError(""); if (!partnerId && !image) { setImageError("Selecione uma imagem para o parceiro."); return; }
    const data = new FormData(); data.set("title", values.title); data.set("link", values.link.trim()); if (image) data.set("image", image);
    try {
      const response = await fetch(partnerId ? `/api/admin/partners/${partnerId}` : "/api/admin/partners", { method: partnerId ? "PATCH" : "POST", body: data });
      if (!response.ok) { const messages: Record<number, string> = { 400: "Confira os campos e a imagem enviados.", 401: "Sua sessão expirou. Entre novamente.", 403: "Você não tem permissão para gerenciar parceiros.", 404: "Este parceiro não foi encontrado.", 413: "A imagem excede o limite de 5 MB." }; setError(messages[response.status] ?? "Não foi possível salvar o parceiro."); return; }
      toast.success(partnerId ? "Parceiro atualizado com sucesso." : "Parceiro criado com sucesso.");
      if (!partnerId) { reset({ title: "", link: "" }); setImage(null); setPreview(""); setFileKey((key) => key + 1); }
      startNavigationLoader(); router.push("/dashboard/partners"); router.refresh();
    } catch { setError("O serviço está temporariamente indisponível. Tente novamente."); }
  }
  if (loading) return <FullPageLoader />;
  return <section className="w-full space-y-5"><header><h1 className="text-2xl font-semibold text-gray-900 dark:text-white">{partnerId ? "Editar parceiro" : "Novo parceiro"}</h1><p className="mt-1 text-sm text-gray-500 dark:text-gray-400">Informe o título, o link e a imagem do parceiro.</p></header>{error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700 dark:bg-red-500/10 dark:text-red-300">{error}</p>}
    <form noValidate onSubmit={handleSubmit(submit)} className="w-full space-y-5 rounded-xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-white/3">
      <div><label htmlFor="partner-title" className="block text-sm font-medium text-gray-900 dark:text-white">Título<span aria-hidden="true" className="text-red-500">*</span></label><input id="partner-title" maxLength={200} aria-invalid={Boolean(errors.title)} aria-describedby={errors.title ? "partner-title-error" : undefined} {...register("title")} className="mt-2 h-11 w-full rounded-lg border border-gray-300 bg-transparent px-3 text-sm text-gray-900 outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 aria-invalid:border-red-500 dark:border-gray-700 dark:bg-gray-900 dark:text-white" />{errors.title && <p id="partner-title-error" role="alert" className="mt-1 text-xs text-red-600 dark:text-red-400">{errors.title.message}</p>}</div>
      <div><label htmlFor="partner-link" className="block text-sm font-medium text-gray-900 dark:text-white">Link <span className="text-gray-500 dark:text-gray-400">(opcional)</span></label><input id="partner-link" type="url" maxLength={2048} placeholder="https://exemplo.com" aria-invalid={Boolean(errors.link)} aria-describedby={errors.link ? "partner-link-error" : undefined} {...register("link")} className="mt-2 h-11 w-full rounded-lg border border-gray-300 bg-transparent px-3 text-sm text-gray-900 outline-none placeholder:text-gray-400 focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 aria-invalid:border-red-500 dark:border-gray-700 dark:bg-gray-900 dark:text-white" />{errors.link && <p id="partner-link-error" role="alert" className="mt-1 text-xs text-red-600 dark:text-red-400">{errors.link.message}</p>}</div>
      <div><label htmlFor="partner-image" className="block text-sm font-medium text-gray-900 dark:text-white">Imagem{partnerId ? <span className="text-gray-500 dark:text-gray-400"> (opcional)</span> : <span aria-hidden="true" className="text-red-500">*</span>}</label><div className="mt-2 grid gap-5 lg:grid-cols-[320px_minmax(0,1fr)]"><div className="min-w-0"><div className="mb-2 flex items-center justify-between gap-2"><span className="text-sm font-medium text-gray-900 dark:text-white">Pré-visualização</span><span className="text-xs text-gray-500 dark:text-gray-400">{image ? "Nova imagem" : savedImage ? "Imagem atual" : "Sem imagem"}</span></div><div className="flex aspect-[4/3] w-full items-center justify-center overflow-hidden rounded-xl border border-gray-200 bg-gray-50 p-3 dark:border-gray-700 dark:bg-gray-900">{preview || savedImage ? <img src={preview || savedImage} alt={image ? "Pré-visualização da nova imagem" : "Pré-visualização da imagem atual"} className="h-full w-full rounded-lg object-contain" /> : <p className="max-w-56 text-center text-sm text-gray-400">A pré-visualização da imagem aparecerá aqui.</p>}</div></div><div className="min-w-0"><FileInput key={fileKey} id="partner-image" accept="image/jpeg,image/png,image/webp" aria-invalid={Boolean(imageError)} aria-describedby="partner-image-help partner-image-error" onChange={(event) => choose(event.currentTarget.files?.[0] ?? null)} /><p id="partner-image-help" className="mt-2 text-xs text-gray-500 dark:text-gray-400">JPEG, PNG ou WebP; máximo de 5 MB. {partnerId ? "Deixe vazio para manter a imagem atual." : ""}</p>{imageError && <p id="partner-image-error" role="alert" className="mt-1 text-xs text-red-600 dark:text-red-400">{imageError}</p>}{image ? <div className="mt-3 rounded-lg border border-gray-200 bg-gray-50 p-3 text-sm dark:border-gray-700 dark:bg-gray-900"><p className="break-all font-medium text-gray-800 dark:text-white">{image.name}</p><p className="mt-1 text-xs text-gray-500 dark:text-gray-400">Nova imagem · {formatFileSize(image.size)}</p></div> : savedImage ? <div className="mt-3 rounded-lg border border-gray-200 bg-gray-50 p-3 text-sm dark:border-gray-700 dark:bg-gray-900"><p className="font-medium text-gray-800 dark:text-white">Imagem atual</p><p className="mt-1 text-xs text-gray-500 dark:text-gray-400">{savedImageSize !== null ? formatFileSize(savedImageSize) : savedImageSizeFailed ? "Não foi possível obter o tamanho do arquivo." : "Carregando tamanho…"}</p></div> : null}</div></div></div>
      <div className="flex justify-end gap-3"><button type="button" disabled={isSubmitting} onClick={() => { startNavigationLoader(); router.push("/dashboard/partners"); }} className="form-cancel-button rounded-lg border border-gray-300 px-4 py-2.5 text-gray-700 dark:border-gray-700 dark:text-gray-200">Cancelar</button><button type="submit" disabled={isSubmitting || !isValid || Boolean(imageError) || (partnerId ? !isDirty && !image : !image)} className="rounded-lg bg-brand-500 px-4 py-2.5 font-medium text-white disabled:opacity-60">{isSubmitting ? "Salvando…" : "Salvar parceiro"}</button></div>
    </form>
  </section>;
}

"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import FullPageLoader from "@/components/common/full-page-loader";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useRouter } from "@/i18n/navigation";
import { startNavigationLoader } from "@/lib/navigation-loader";
import { useEffect, useState } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { z } from "zod";
import { toast } from "sonner";

const createUserSchema = z.object({
  name: z.string().trim().min(1, "Informe o nome.").max(255),
  email: z.string().trim().email("Informe um e-mail válido.").max(254),
  role: z.enum(["ADMIN", "EDITOR"], { error: "Selecione um perfil." }),
  password: z
    .string()
    .min(8, "A senha deve ter pelo menos 8 caracteres.")
    .max(128, "A senha deve ter no máximo 128 caracteres."),
});
const editUserSchema = createUserSchema.extend({
  password: z.string().max(128, "A senha deve ter no máximo 128 caracteres."),
});
type UserFormValues = z.infer<typeof createUserSchema>;

export default function UserForm({ userId }: { userId?: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(Boolean(userId));
  const [pageError, setPageError] = useState("");
  const {
    register,
    control,
    handleSubmit,
    setValue,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<UserFormValues>({
    resolver: zodResolver(userId ? editUserSchema : createUserSchema),
    defaultValues: { name: "", email: "", role: "EDITOR", password: "" },
  });
  useEffect(() => {
    if (userId) return;
    return () => {
      reset({ name: "", email: "", role: "EDITOR", password: "" });
      setPageError("");
    };
  }, [userId, reset]);
  const [name, email, password] = useWatch({ control, name: ["name", "email", "password"] });
  const hasEnteredValue = [name, email, password].some((value) => value.trim().length > 0);

  useEffect(() => {
    if (!userId) return;
    const controller = new AbortController();
    void fetch(`/api/admin/users/${userId}`, { cache: "no-store", signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) throw new Error("Não foi possível carregar este usuário.");
        return (await response.json()) as { name: string; email: string; role: "ADMIN" | "EDITOR" };
      })
      .then((user) => {
        setValue("name", user.name);
        setValue("email", user.email);
        setValue("role", user.role);
      })
      .catch((cause: unknown) => {
        if (!controller.signal.aborted) {
          setPageError(cause instanceof Error ? cause.message : "Falha ao carregar usuário.");
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [userId, setValue]);

  async function submit(values: UserFormValues) {
    setPageError("");
    const body: Record<string, string> = {
      name: values.name,
      email: values.email,
      role: values.role,
    };
    if (values.password.trim()) body.password = values.password;
    else if (!userId) body.password = values.password;
    const response = await fetch(userId ? `/api/admin/users/${userId}` : "/api/admin/users", {
      method: userId ? "PATCH" : "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
    });
    if (!response.ok) {
      const data = (await response.json().catch(() => null)) as {
        message?: string | string[];
      } | null;
      setPageError(
        Array.isArray(data?.message)
          ? data.message.join(" ")
          : (data?.message ?? "Não foi possível salvar o usuário."),
      );
      return;
    }
    toast.success(userId ? "Usuário atualizado com sucesso." : "Usuário criado com sucesso.");
    startNavigationLoader();
    router.push("/dashboard/users");
    router.refresh();
  }

  if (loading) return <FullPageLoader />;
  return (
    <section className="w-full space-y-5">
      <header>
        <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">
          {userId ? "Editar usuário" : "Adicionar usuário"}
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          Informe os dados da conta e seu perfil de acesso.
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
          Nome<span className="text-red-500">*</span>
          <input
            {...register("name")}
            autoComplete="name"
            className="mt-2 w-full rounded-lg border border-gray-300 px-3 py-2.5 dark:bg-gray-900"
          />
          {errors.name && (
            <span role="alert" className="mt-1 block text-xs text-red-600">
              {errors.name.message}
            </span>
          )}
        </label>
        <label className="block text-sm font-medium">
          E-mail<span className="text-red-500">*</span>
          <input
            {...register("email")}
            type="email"
            autoComplete="email"
            className="mt-2 w-full rounded-lg border border-gray-300 px-3 py-2.5 dark:bg-gray-900"
          />
          {errors.email && (
            <span role="alert" className="mt-1 block text-xs text-red-600">
              {errors.email.message}
            </span>
          )}
        </label>
        <label className="block text-sm font-medium">
          Perfil<span className="text-red-500">*</span>
          <Controller
            name="role"
            control={control}
            render={({ field }) => (
              <Select
                value={field.value}
                onValueChange={(value) => {
                  if (value === "ADMIN" || value === "EDITOR") field.onChange(value);
                }}
                items={[
                  { value: "ADMIN", label: "Administrador" },
                  { value: "EDITOR", label: "Editor" },
                ]}
              >
                <SelectTrigger className="mt-2" aria-invalid={Boolean(errors.role)}>
                  <SelectValue placeholder="Selecione um perfil" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ADMIN">Administrador</SelectItem>
                  <SelectItem value="EDITOR">Editor</SelectItem>
                </SelectContent>
              </Select>
            )}
          />
          {errors.role && (
            <span role="alert" className="mt-1 block text-xs text-red-600">
              {errors.role.message}
            </span>
          )}
        </label>
        <label className="block text-sm font-medium">
          {userId ? (
            "Nova senha (opcional)"
          ) : (
            <>
              Senha<span className="text-red-500">*</span>
            </>
          )}
          <input
            {...register("password")}
            type="password"
            autoComplete="new-password"
            className="mt-2 w-full rounded-lg border border-gray-300 px-3 py-2.5 dark:bg-gray-900"
          />
          {!userId && (
            <span className="mt-1 block text-xs text-gray-500">
              A senha precisa ter pelo menos 8 caracteres.
            </span>
          )}
          {errors.password && (
            <span role="alert" className="mt-1 block text-xs text-red-600">
              {errors.password.message}
            </span>
          )}
        </label>
        <div className="flex justify-end gap-3">
          <button
            type="button"
            onClick={() => {
              startNavigationLoader();
              router.push("/dashboard/users");
            }}
            className="form-cancel-button rounded-lg border border-gray-300 px-4 py-2.5"
          >
            Cancelar
          </button>
          <button
            disabled={isSubmitting || (!userId && !hasEnteredValue)}
            className="bg-brand-500 rounded-lg px-4 py-2.5 font-medium text-white disabled:opacity-60"
          >
            {isSubmitting ? "Salvando…" : "Salvar usuário"}
          </button>
        </div>
      </form>
    </section>
  );
}

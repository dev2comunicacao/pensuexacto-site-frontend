"use client";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group";
import { Link } from "@/i18n/navigation";
import { EyeCloseIcon, EyeIcon } from "@/icons";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { signInSchema, type SignInFormData } from "./schema";

export default function SignInFormFields() {
  const [showPassword, setShowPassword] = useState(false);
  const router = useRouter();

  const {
    register,
    handleSubmit,
    control,
    setError,
    clearErrors,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<SignInFormData>({
    resolver: zodResolver(signInSchema),
    defaultValues: {
      email: "",
      password: "",
      keepLoggedIn: false,
    },
    mode: "onTouched",
  });

  const handleFormSubmit = async (values: SignInFormData) => {
    clearErrors("root");
    try {
      const response = await fetch("/api/auth/signin", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          email: values.email,
          password: values.password,
          rememberMe: values.keepLoggedIn === true,
        }),
      });
      const result = (await response.json()) as { message?: string };

      if (!response.ok) {
        const message = result.message === "Invalid credentials."
          ? "E-mail ou senha incorretos."
          : result.message === "The service is temporarily unavailable."
            ? "O serviço está temporariamente indisponível. Tente novamente em instantes."
            : "Não foi possível entrar. Verifique seus dados e tente novamente.";
        setError("root.server", { message });
        return;
      }

      toast.success("Login realizado com sucesso.");
      reset({ email: "", password: "", keepLoggedIn: false });
      setShowPassword(false);
      router.replace("/dashboard");
      router.refresh();
    } catch {
      setError("root.server", {
        message: "Não foi possível conectar ao serviço. Tente novamente em instantes.",
      });
    }
  };

  return (
    <form
      onSubmit={handleSubmit(handleFormSubmit)}
      className="space-y-5"
      noValidate
    >
      <Field data-invalid={Boolean(errors.email)} className="gap-0">
        <FieldLabel className="mb-1.5 block">
          E-mail <span className="text-red-500">*</span>
        </FieldLabel>
        <Input
          {...register("email")}
          type="email"
          placeholder="seu@email.com"
          autoComplete="username"
          maxLength={254}
          aria-invalid={errors.email ? "true" : undefined}
        />
        <FieldError errors={[errors.email]} className="mt-2" />
      </Field>

      <Field data-invalid={Boolean(errors.password)} className="gap-0">
        <FieldLabel className="mb-1.5 block">
          Senha <span className="text-red-500">*</span>
        </FieldLabel>
        <InputGroup>
          <InputGroupInput
            {...register("password")}
            type={showPassword ? "text" : "password"}
            placeholder="Digite sua senha"
            autoComplete="current-password"
            aria-invalid={errors.password ? "true" : undefined}
          />
          <InputGroupAddon align="inline-end">
            <InputGroupButton
              size="icon-xs"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? "Ocultar senha" : "Mostrar senha"}
              className="text-gray-500 dark:text-gray-400"
            >
              {showPassword ? (
                <EyeIcon className="fill-current" />
              ) : (
                <EyeCloseIcon className="fill-current" />
              )}
            </InputGroupButton>
          </InputGroupAddon>
        </InputGroup>
        <FieldError errors={[errors.password]} className="mt-2" />
      </Field>

      <div className="flex items-center justify-between">
        <Field orientation="horizontal" className="w-auto items-center gap-3">
          <Controller
            control={control}
            name="keepLoggedIn"
            render={({ field }) => (
              <Checkbox
                id="keep-logged-in"
                checked={field.value}
                onCheckedChange={(checked) => field.onChange(Boolean(checked))}
              />
            )}
          />
          <FieldLabel
            htmlFor="keep-logged-in"
            className="text-theme-sm block cursor-pointer font-normal text-gray-700 dark:text-gray-400"
          >
            Manter conectado
          </FieldLabel>
        </Field>
        <Link
          href="/forgot-password"
          className="text-sm text-brand-500 hover:text-brand-600 dark:text-brand-400"
        >
          Esqueceu a senha?
        </Link>
      </div>

      {errors.root?.server && (
        <p role="alert" className="text-sm text-red-600 dark:text-red-400">
          {errors.root.server.message}
        </p>
      )}

      <div>
        <Button
          className="w-full"
          size="lg"
          type="submit"
          disabled={isSubmitting}
        >
          {isSubmitting ? "Entrando…" : "Entrar"}
        </Button>
      </div>
    </form>
  );
}

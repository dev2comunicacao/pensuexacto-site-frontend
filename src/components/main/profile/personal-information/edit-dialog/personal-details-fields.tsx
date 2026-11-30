"use client";

import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { PersonalDetailsFieldsProps } from "./types";

export default function PersonalDetailsFields({
  register,
  errors,
}: PersonalDetailsFieldsProps) {
  return (
    <div className="space-y-4">
      <h3 className="text-base font-medium text-gray-800 dark:text-white/90">
        Dados pessoais
      </h3>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field data-invalid={Boolean(errors.firstName)}>
          <FieldLabel className="mb-1.5 block">
            Nome <span className="text-red-500">*</span>
          </FieldLabel>
          <Input
            {...register("firstName")}
            type="text"
            placeholder="Digite seu nome"
            aria-invalid={errors.firstName ? "true" : undefined}
          />
          <FieldError errors={[errors.firstName]} />
        </Field>

        <Field data-invalid={Boolean(errors.lastName)}>
          <FieldLabel className="mb-1.5 block">
            Sobrenome
          </FieldLabel>
          <Input
            {...register("lastName")}
            type="text"
            placeholder="Digite seu sobrenome"
            aria-invalid={errors.lastName ? "true" : undefined}
          />
          <FieldError errors={[errors.lastName]} />
        </Field>
      </div>

      <Field data-invalid={Boolean(errors.email)}>
        <FieldLabel className="mb-1.5 block">
          E-mail <span className="text-red-500">*</span>
        </FieldLabel>
        <Input
          {...register("email")}
          type="email"
          placeholder="voce@exemplo.com"
          aria-invalid={errors.email ? "true" : undefined}
        />
        <FieldError errors={[errors.email]} />
      </Field>
    </div>
  );
}

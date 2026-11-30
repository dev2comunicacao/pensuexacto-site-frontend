import type { Metadata } from "next";
import Link from "next/link";
import { ForgotPasswordForm } from "@/components/auth/forgot-password-form";
import { ChevronLeftIcon } from "@/icons";

export const metadata: Metadata = {
  title: "Recuperar senha | Pensu Exacto",
};

export default function ForgotPasswordPage() {
  return (
    <main className="flex w-full flex-1 flex-col lg:w-1/2">
      <div className="mx-auto mb-5 w-full max-w-md sm:pt-10">
        <Link
          href="/"
          className="inline-flex items-center text-sm text-gray-500 transition-colors hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300"
        >
          <ChevronLeftIcon className="rtl:rotate-180" />
          Voltar à página inicial
        </Link>
      </div>

      <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-10 sm:py-0">
        <div>
          <h1 className="mb-2 text-title-sm font-semibold text-gray-800 sm:text-title-md dark:text-white/90">
            Esqueceu sua senha?
          </h1>
          <p className="text-sm leading-6 text-gray-500 dark:text-gray-400">
            Informe o e-mail vinculado à sua conta para receber o link de
            redefinição da senha.
          </p>
          <ForgotPasswordForm />
          <p className="mt-5 text-sm font-normal text-gray-700 dark:text-gray-400">
            Lembrou sua senha?{" "}
            <Link
              href="/login"
              className="text-brand-500 hover:text-brand-600 dark:text-brand-400"
            >
              Entrar
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
}

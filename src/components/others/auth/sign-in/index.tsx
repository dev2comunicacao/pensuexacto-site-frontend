"use client";

import { Link } from "@/i18n/navigation";
import { ChevronLeftIcon } from "@/icons";
import { cn } from "@/utils";
import SignInHeader from "./header";
import SignInFormFields from "./form";

export default function SignIn({
  sessionExpired = false,
  clearForm = false,
}: Readonly<{ sessionExpired?: boolean; clearForm?: boolean }>) {
  return (
    <div className={cn("flex w-full flex-1 flex-col lg:w-1/2")}>
      <div className="mx-auto mb-5 w-full max-w-md sm:pt-10">
        <Link
          href="/"
          className="inline-flex items-center text-sm text-gray-500 transition-colors hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300"
        >
          <ChevronLeftIcon className="rtl:rotate-180" />
          Voltar à página inicial
        </Link>
      </div>

      <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center">
        <div>
          <SignInHeader
            title="Entrar"
            description="Informe seu e-mail e sua senha para acessar o painel."
          />

          <div>
            {sessionExpired && (
              <p
                role="status"
                className="mb-5 rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-900 dark:bg-amber-500/10 dark:text-amber-200"
              >
                Sua sessão terminou. Entre novamente para continuar.
              </p>
            )}
            <SignInFormFields key={clearForm ? "logout-cleared" : "fresh"} />

          </div>
        </div>
      </div>
    </div>
  );
}

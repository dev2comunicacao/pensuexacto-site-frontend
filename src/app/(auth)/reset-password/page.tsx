import type { Metadata } from "next";
import { ResetPasswordForm } from "@/components/auth/reset-password-form";

export const metadata: Metadata = {
  title: "Redefinir senha | Pensu Exacto",
};

export default function ResetPasswordPage() {
  return (
    <main className="flex w-full flex-1 flex-col lg:w-1/2">
      <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-10">
        <h1 className="mb-2 text-2xl font-semibold text-gray-800 dark:text-white/90">
          Criar nova senha
        </h1>
        <p className="text-sm leading-6 text-gray-500 dark:text-gray-400">
          Defina uma nova senha para sua conta.
        </p>
        <ResetPasswordForm />
      </div>
    </main>
  );
}

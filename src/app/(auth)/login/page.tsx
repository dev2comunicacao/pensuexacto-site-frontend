import type { Metadata } from "next";
import { redirect } from "next/navigation";
import SignIn from "@/components/others/auth/sign-in";
import { getSessionUser } from "@/lib/session";

export const metadata: Metadata = {
  title: "Entrar | Pensu Exacto",
  description: "Acesse o painel administrativo do Pensu Exacto.",
};

export const instant = false;

export default async function LoginPage({
  searchParams,
}: Readonly<{
  searchParams: Promise<{ reason?: string }>;
}>) {
  const [user, params] = await Promise.all([getSessionUser(), searchParams]);
  if (user) redirect("/dashboard");
  return (
    <SignIn
      sessionExpired={params.reason === "session"}
      clearForm={params.reason === "signed-out"}
    />
  );
}

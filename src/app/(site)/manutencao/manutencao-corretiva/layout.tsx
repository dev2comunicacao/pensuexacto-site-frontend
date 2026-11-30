import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Manutenção corretiva",
  description:
    "Diagnóstico e manutenção corretiva de instrumentos de medição com suporte técnico especializado.",
};

export default function ManutencaoCorretivaLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return children;
}

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Manutenção preventiva",
  description:
    "Manutenção preventiva para reduzir falhas e manter a confiabilidade dos instrumentos e equipamentos.",
};

export default function ManutencaoPreventivaLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return children;
}

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Manutenção de instrumentos",
  description:
    "Serviços de manutenção preventiva e corretiva para instrumentos de medição e equipamentos laboratoriais.",
};

export default function ManutencaoLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}

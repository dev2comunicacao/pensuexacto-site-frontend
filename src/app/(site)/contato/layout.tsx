import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Contato",
  description:
    "Fale com a Pensu Exacto para solicitar informações, suporte ou orçamento de serviços de metrologia.",
};

export default function ContatoLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Consultoria e treinamento",
  description:
    "Consultoria técnica e treinamentos em metrologia, calibração e sistemas de gestão da qualidade.",
};

export default function ConsultoriaLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}

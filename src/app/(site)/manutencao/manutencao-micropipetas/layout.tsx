import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Manutenção de micropipetas",
  description: "Manutenção, calibração e suporte para micropipetas e instrumentos de pipetagem.",
};

export default function MicropipetasLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}

import GridShape from "@/components/common/grid-shape";
import ThemeToggler from "@/components/common/theme-toggler";
import { Link } from "@/i18n/navigation";
import Image from "next/image";
import { setRequestLocale } from "next-intl/server";

export default function AuthLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  setRequestLocale("en");
  return (
    <div className="relative z-1 bg-white p-6 sm:p-0 dark:bg-gray-900">
        <div className="relative flex h-screen w-full flex-col justify-center sm:p-0 lg:flex-row dark:bg-gray-900">
          {children}
          <div className="relative hidden h-full w-full items-center justify-center overflow-y-auto bg-brand-950 lg:grid lg:w-1/2 dark:bg-white/5">
            <div className="z-1 flex min-h-full items-center justify-center">
              <GridShape />

              <div className="flex max-w-md flex-col items-center px-6 py-10">
                <Link href="/" className="mb-4 block">
                  <Image
                    width={110}
                    height={110}
                    src="/images/logo.png"
                    alt="Pensu Exactu"
                  />
                </Link>
                <h1 className="mb-3 text-center text-2xl font-semibold text-white">
                  Metrologia com confiança e precisão
                </h1>
                <p className="mb-6 text-center text-sm leading-6 text-gray-300 dark:text-white/70">
                  Há mais de 20 anos, ajudamos organizações a tomar decisões
                  confiáveis por meio de serviços de calibração realizados com
                  excelência técnica e imparcialidade.
                </p>
                <div className="flex flex-wrap justify-center gap-2">
                  <span className="rounded-full border border-white/20 px-3 py-1 text-xs text-white/80">
                    Acreditados RBC desde 2007
                  </span>
                  <span className="rounded-full border border-white/20 px-3 py-1 text-xs text-white/80">
                    NBR ISO/IEC 17025:2017
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="fixed inset-e-6 bottom-6 z-50 hidden sm:block">
            <ThemeToggler />
          </div>
        </div>
    </div>
  );
}

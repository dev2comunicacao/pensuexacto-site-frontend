"use client";

import { Logo } from "@/components/site/Logo";
import { MobileSiteNavigation } from "@/components/site/MobileSiteNavigation";
import { SiteNavigation, type SiteMenuItem } from "@/components/site/SiteNavigation";
import Link from "next/link";
import { useState } from "react";

export type SiteHeaderData = {
  logoUrl: string | null;
  menuItems: SiteMenuItem[];
};

export function Header({ headerData }: { headerData: SiteHeaderData }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="bg-white shadow-[0px_1px_3px_#00000029] sticky top-0 z-99">
      <div className="bg-project-navy py-2.5">
        <div className="container header-top">
          <nav aria-label="Navegação principal">
            <ul className="flex items-center justify-center lg:justify-end gap-8">
              <li>
                <Link
                  href="/documentacao"
                >
                  Documentação
                </Link>
              </li>
              <li>
                <Link
                  href="/blog"
                >
                  Blog
                </Link>
              </li>
            </ul>
          </nav>
        </div>
      </div>

      <div className="container py-1.5 px-3 lg:px-0">
        <div className="flex items-center justify-between gap-4">
          <Link href="/" aria-label="Pensu Exacto — início">
            <Logo
              key={headerData.logoUrl ?? "default"}
              logoUrl={headerData.logoUrl}
              className="h-12 w-auto object-contain sm:h-[78px]"
            />
          </Link>

          <nav aria-label="Menu principal do site" className="hidden lg:block">
            <SiteNavigation items={headerData.menuItems} />
          </nav>

          <Link href="/contato" className="hidden rounded-[5px_5px_5px_0px] bg-project-sky p-2.5 font-archivo text-lg leading-5 text-white transition-all duration-200 hover:bg-project-sky/90 lg:inline-flex">
            Contato
          </Link>

          <button
            type="button"
            aria-label={mobileMenuOpen ? "Fechar menu" : "Abrir menu"}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-site-navigation"
            onClick={() => setMobileMenuOpen((open) => !open)}
            className="relative grid size-11 place-items-center rounded-md text-project-navy transition-colors hover:bg-project-surface lg:hidden"
          >
            <span aria-hidden="true" className="pointer-events-none absolute left-1/2 top-1/2 block size-6 -translate-x-1/2 -translate-y-1/2">
              <span
                className={`absolute left-0 h-0.5 w-6 rounded-full bg-current transition-all duration-300 ease-in-out ${mobileMenuOpen ? "top-1/2 -translate-y-1/2 rotate-45" : "top-[4px]"}`}
              />
              <span
                className={`absolute left-0 top-1/2 h-0.5 w-6 -translate-y-1/2 rounded-full bg-current transition-all duration-200 ease-in-out ${mobileMenuOpen ? "scale-x-0 opacity-0" : "scale-x-100 opacity-100"}`}
              />
              <span
                className={`absolute left-0 h-0.5 w-6 rounded-full bg-current transition-all duration-300 ease-in-out ${mobileMenuOpen ? "top-1/2 -translate-y-1/2 -rotate-45" : "top-[18px]"}`}
              />
            </span>
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <div id="mobile-site-navigation" className="border-t border-project-border px-4 pb-4 lg:hidden">
          <nav aria-label="Menu principal mobile">
            <MobileSiteNavigation
              items={headerData.menuItems}
              onNavigate={() => setMobileMenuOpen(false)}
            />
          </nav>
          <Link
            href="/contato"
            onClick={() => setMobileMenuOpen(false)}
            className="mt-3 inline-flex w-full items-center justify-center rounded-[5px_5px_5px_0px] bg-project-sky px-4 py-3 font-archivo text-[16px] leading-4 text-white transition-colors duration-200 hover:bg-project-sky/90"
          >
            Contato
          </Link>
        </div>
      )}
    </header>
  );
}

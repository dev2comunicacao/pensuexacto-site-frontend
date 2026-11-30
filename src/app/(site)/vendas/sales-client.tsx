"use client";

import SaleCategoryImage from "@/components/sales/sale-category-image";
import { Breadcrumb } from "@/components/site/Breadcrumb";
import { Footer, type SiteFooterData } from "@/components/site/Footer";
import { Header, type SiteHeaderData } from "@/components/site/Header";
import { Cta } from "@/components/site/home/Cta";
import { type PublicPartner } from "@/components/site/home/Parceiros";
import { ArrowLeftIcon } from "@/components/site/icons/ArrowLeftIcon";
import { ArrowRightIcon } from "@/components/site/icons/ArrowRightIcon";
import { LinkExternoIcon } from "@/components/site/icons/LinkExternoIcon";
import { TodosProdutosIcon } from "@/components/site/icons/TodosProdutosIcon";
import { XIcon } from "@/components/site/icons/XIcon";
import { Title } from "@/components/site/Title";
import { useEffect, useMemo, useState } from "react";

type PublicPageMetadata = {
  id: string;
  title: string;
  subtitle: string | null;
  content: string | null;
  image: string | null;
};
type SiteData = {
  header: SiteHeaderData;
  footer: SiteFooterData;
  page: PublicPageMetadata | null;
  partners: PublicPartner[];
};
type PublicSaleCategory = { id: string; name: string; imageUrl: string | null; sortOrder: number };
type PublicSale = {
  id: string;
  title: string;
  imageUrl: string;
  updatedAt: string;
  sortOrder: number;
  category: { id: string; name: string };
};

export default function SalesClient({
  initialData,
}: {
  initialData: { siteData: SiteData; saleCategories: PublicSaleCategory[]; sales: PublicSale[] };
}) {
  const [siteData] = useState(initialData.siteData);
  const [saleCategories] = useState(initialData.saleCategories);
  const [sales] = useState(initialData.sales);
  const [lightboxSaleId, setLightboxSaleId] = useState<string | null>(null);
  const [activeCategoryId, setActiveCategoryId] = useState<string | null>(null);
  function scrollToSales(targetId: string) {
    document.getElementById(targetId)?.scrollIntoView({ behavior: "smooth", block: "start" });
  }
  const orderedSales = useMemo(() => {
    const categoryOrder = new Map(saleCategories.map((category, index) => [category.id, index]));
    return [...sales].sort((first, second) => {
      const categoryDifference =
        (categoryOrder.get(first.category.id) ?? Number.MAX_SAFE_INTEGER) -
        (categoryOrder.get(second.category.id) ?? Number.MAX_SAFE_INTEGER);
      return categoryDifference || first.sortOrder - second.sortOrder;
    });
  }, [saleCategories, sales]);
  const lightboxIndex = orderedSales.findIndex((sale) => sale.id === lightboxSaleId);
  const lightboxSale = lightboxIndex >= 0 ? orderedSales[lightboxIndex] : null;

  useEffect(() => {
    if (!lightboxSale) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setLightboxSaleId(null);
      if (event.key === "ArrowLeft") {
        setLightboxSaleId(
          orderedSales[(lightboxIndex - 1 + orderedSales.length) % orderedSales.length]?.id ?? null,
        );
      }
      if (event.key === "ArrowRight") {
        setLightboxSaleId(orderedSales[(lightboxIndex + 1) % orderedSales.length]?.id ?? null);
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [lightboxIndex, lightboxSale, orderedSales]);

  useEffect(() => {
    function updateActiveCategory() {
      const anchor = 160;
      const currentSection = saleCategories
        .map((category) => document.getElementById(`sales-category-${category.id}`))
        .filter((section): section is HTMLElement => section !== null)
        .find((section) => {
          const bounds = section.getBoundingClientRect();
          return bounds.top <= anchor && bounds.bottom > anchor;
        });

      if (currentSection) {
        setActiveCategoryId(currentSection.id.replace("sales-category-", ""));
      } else {
        const listing = document.getElementById("sales-list");
        if (listing && listing.getBoundingClientRect().top > anchor) setActiveCategoryId(null);
      }
    }

    window.addEventListener("scroll", updateActiveCategory, { passive: true });
    updateActiveCategory();
    return () => window.removeEventListener("scroll", updateActiveCategory);
  }, [saleCategories, sales]);

  return (
    <>
      <Header headerData={siteData.header} />

      <main>
        <Breadcrumb items={[{ label: "Vendas" }]} />

        <div className="container mt-10 px-3 lg:px-0">
          <Title
            tag={siteData.page?.title ?? "VENDAS"}
            title={
              siteData.page?.subtitle ??
              "Podemos lhe ajudar a escolher o <strong>melhor equipamento</strong> para <span>suas necessidades</span>"
            }
            className="mx-auto mb-7.5 max-w-[708px] text-center"
          />

          <div className="bg-project-surface mb-[53px] rounded-[0px_0px_20px_20px] px-[18px] py-[10px] lg:sticky lg:top-[134px] lg:z-50">
            <ul className="grid grid-cols-3 gap-4.5 md:grid-cols-4 lg:grid-cols-7">
              <li
                className={`page-sales-category cursor-pointer${activeCategoryId === null ? "active" : ""}`}
                role="button"
                tabIndex={0}
                onClick={() => scrollToSales("sales-list")}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    scrollToSales("sales-list");
                  }
                }}
              >
                <TodosProdutosIcon />
                <span>Todos os Produtos</span>
              </li>
              {saleCategories.map((category) => (
                <li
                  key={category.id}
                  className={`page-sales-category cursor-pointer${activeCategoryId === category.id ? "active" : ""}`}
                  role="button"
                  tabIndex={0}
                  onClick={() => scrollToSales(`sales-category-${category.id}`)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" || event.key === " ") {
                      event.preventDefault();
                      scrollToSales(`sales-category-${category.id}`);
                    }
                  }}
                >
                  <div className="iconsale">
                    {category.imageUrl ? (
                      <SaleCategoryImage
                        src={`/api/public/sales/categories/${encodeURIComponent(category.id)}/image/${encodeURIComponent(category.imageUrl.split("/").at(-1) ?? "")}`}
                        alt={category.name}
                        className="max-h-[50px] max-w-full object-contain"
                      />
                    ) : (
                      <TodosProdutosIcon />
                    )}
                  </div>
                  <span>{category.name}</span>
                </li>
              ))}
            </ul>
          </div>

          <div id="sales-list" className="scroll-mt-[150px]">
            {saleCategories.map((category) => {
              const categorySales = sales
                .filter((sale) => sale.category.id === category.id)
                .toSorted((a, b) => a.sortOrder - b.sortOrder);
              if (categorySales.length === 0) return null;

              return (
                <section
                  id={`sales-category-${category.id}`}
                  key={category.id}
                  className="mb-10 scroll-mt-[150px]"
                >
                  <h2 className="font-archivo mb-[30px] border-b border-[#10A6F4] pb-[15px] text-center text-[32px] leading-9 font-semibold text-[#1F2D3D]">
                    {category.name}
                  </h2>

                  <div className="flex flex-wrap justify-center gap-5">
                    {categorySales.map((sale) => {
                      const filename = sale.imageUrl.split("/").at(-1) ?? "";
                      const imageSrc = `/api/public/sales/${encodeURIComponent(sale.id)}/image/${encodeURIComponent(filename)}?v=${encodeURIComponent(sale.updatedAt)}`;
                      return (
                        <article
                          key={sale.id}
                          className="w-full max-w-[285px] overflow-hidden rounded-b-[20px]"
                        >
                          <button
                            type="button"
                            onClick={() => setLightboxSaleId(sale.id)}
                            aria-label={`Ampliar imagem de ${sale.title}`}
                            className="relative flex aspect-square w-full cursor-zoom-in items-center justify-center border border-[#E6EBF0] bg-white"
                          >
                            <div className="absolute top-[10px] right-[10px]">
                              <LinkExternoIcon />
                            </div>

                            <SaleCategoryImage
                              src={imageSrc}
                              alt={sale.title}
                              className="h-full max-h-full w-full object-contain"
                            />
                          </button>

                          <div className="bg-project-surface font-archivo text-project-navy flex min-h-[60px] items-center justify-center px-3 text-center text-[18px] leading-[22px]">
                            {sale.title}
                          </div>
                        </article>
                      );
                    })}
                  </div>
                </section>
              );
            })}
          </div>
        </div>

        <div className="border-project-border mt-15 border-t">
          <Cta />
        </div>
      </main>

      {lightboxSale && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-[#1F2D3D]/80 p-4 sm:p-8"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setLightboxSaleId(null);
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-label={lightboxSale.title}
            className="flex max-h-[85vh] w-full max-w-[1200px] flex-col bg-white shadow-xl"
          >
            <div className="flex min-h-0 flex-1 items-center justify-center p-6 sm:p-10">
              <SaleCategoryImage
                src={`/api/public/sales/${encodeURIComponent(lightboxSale.id)}/image/${encodeURIComponent(lightboxSale.imageUrl.split("/").at(-1) ?? "")}?v=${encodeURIComponent(lightboxSale.updatedAt)}`}
                alt={lightboxSale.title}
                className="max-h-full max-w-full object-contain"
              />
            </div>
            <p className="font-archivo text-project-black border-b border-[#10A6F4] px-4 py-[25px] text-center text-[20px] leading-[26px] font-medium">
              {lightboxSale.title}
            </p>
            <nav
              aria-label="Navegação das imagens"
              className="flex items-center justify-center gap-3 py-5"
            >
              <button
                type="button"
                onClick={() =>
                  setLightboxSaleId(
                    orderedSales[(lightboxIndex - 1 + orderedSales.length) % orderedSales.length]
                      ?.id ?? null,
                  )
                }
                aria-label="Imagem anterior"
                className="button-lightbox"
              >
                <ArrowLeftIcon />
              </button>
              <button
                type="button"
                onClick={() => setLightboxSaleId(null)}
                aria-label="Fechar imagem"
                className="button-lightbox"
              >
                <XIcon />
              </button>
              <button
                type="button"
                onClick={() =>
                  setLightboxSaleId(
                    orderedSales[(lightboxIndex + 1) % orderedSales.length]?.id ?? null,
                  )
                }
                aria-label="Próxima imagem"
                className="button-lightbox"
              >
                <ArrowRightIcon />
              </button>
            </nav>
          </section>
        </div>
      )}

      <Footer footerData={siteData.footer} />
    </>
  );
}

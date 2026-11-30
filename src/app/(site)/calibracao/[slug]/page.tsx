import type { Metadata } from "next";
import { Breadcrumb } from "@/components/site/Breadcrumb";
import { Footer, type SiteFooterData } from "@/components/site/Footer";
import { Header, type SiteHeaderData } from "@/components/site/Header";
import { Cta } from "@/components/site/home/Cta";
import { SoliciteOrcamento } from "@/components/site/SoliciteOrcamento";
import { Title } from "@/components/site/Title";
import { loadPublicCollectionServer, loadPublicServer } from "@/lib/load-public-server";
import { cn } from "@/utils";
import Link from "next/link";
import { connection } from "next/server";

export const instant = false;

type SiteData = {
  header: SiteHeaderData;
  footer: SiteFooterData;
};
type PublicCalibration = {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  description: string;
  image: string;
  faqs: { question: string; answer: string; sortOrder: number }[];
};

const defaultSiteData: SiteData = {
  header: { logoUrl: null, menuItems: [] },
  footer: {
    logoUrl: null,
    address: "",
    neighborhood: "",
    city: "",
    postalCode: "",
    email: "",
    phones: [],
    weekdaySchedule: "",
    weekendSchedule: "",
  },
};

async function getCalibration(slug: string) {
  const list = await loadPublicCollectionServer<PublicCalibration>("/calibrations/public");
  return Array.isArray(list) ? (list.find((item) => item.slug === slug) ?? null) : null;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const calibration = await getCalibration(slug);
  return {
    title: calibration?.title ?? "Calibração não encontrada",
    description:
      calibration?.subtitle ||
      `Conheça os serviços de calibração ${calibration?.title ?? "da Pensu Exacto"}.`,
  };
}

export default async function PublicCalibracao({ params }: { params: Promise<{ slug: string }> }) {
  await connection();
  const { slug } = await params;
  const [header, footer, calibrations] = await Promise.all([
    loadPublicServer<SiteHeaderData>("/site-settings/public/header", defaultSiteData.header),
    loadPublicServer<SiteFooterData>("/site-settings/public/footer", defaultSiteData.footer),
    loadPublicCollectionServer<PublicCalibration>("/calibrations/public"),
  ]);
  const siteData: SiteData = { header, footer };
  const items = Array.isArray(calibrations) ? calibrations : [];
  const calibration = items.find((item) => item.slug === slug) ?? null;

  return (
    <>
      <Header headerData={siteData.header} />

      <main>
        <Breadcrumb
          items={[
            { href: "/calibracao", label: "Calibração" },
            ...(calibration ? [{ label: calibration.title }] : []),
          ]}
        />

        <div className="container mt-10 px-3 lg:px-0">
          <Link
            href="/calibracao"
            className="font-archivo text-project-navy text-[16px] leading-[20px]"
          >
            {"<"} voltar
          </Link>

          <Title
            tag={calibration?.title ?? "CALIBRAÇÃO"}
            title={calibration?.subtitle ?? calibration?.title ?? "Calibração"}
            className="mx-auto mb-10 max-w-[814px] text-center"
          />

          {calibration ? (
            <div className="gap-[60px] md:flex">
              <div className="w-full max-w-[900px]">
                <div
                  className="page-content w-full"
                  dangerouslySetInnerHTML={{ __html: calibration.description }}
                />
              </div>

              <aside className="w-full flex-1">
                <div className="sticky top-[150px]">
                  <nav
                    aria-label="Serviços em manutenção"
                    className="bg-project-border mb-6 rounded-[10px_10px_10px_0] px-5 py-7.5"
                  >
                    <h2 className="font-archivo text-project-black mb-[10px] text-center text-[20px] leading-6.5 font-medium">
                      Outros Serviços em Calibração:
                    </h2>
                    <ul className="font-archivo text-project-navy space-y-2 text-[18px] leading-5.5">
                      {calibrations
                        .filter((item) => item.slug !== calibration.slug)
                        .map((item) => (
                          <li key={item.id}>
                            <Link
                              href={`/calibracao/${item.slug}`}
                              className="hover:text-project-sky transition-all"
                            >
                              <span aria-hidden="true" className="text-project-sky">
                                •{" "}
                              </span>
                              {item.title.replace(/^Calibração(?:\s+de)?\s*/i, "")}
                            </Link>
                          </li>
                        ))}
                    </ul>
                  </nav>

                  <SoliciteOrcamento />
                </div>
              </aside>
            </div>
          ) : (
            <div className="font-archivo text-project-navy py-10 text-center text-[18px]">
              <p>Calibração não encontrada.</p>
              <Link href="/calibracao" className="text-project-sky underline">
                Ver todas as calibrações
              </Link>
            </div>
          )}
        </div>

        <div className="bg-project-border mt-15 rounded-[80px_80px_0px_0px] py-15">
          <div className="container px-3 lg:px-0">
            <div className={cn("section-title mb-10 text-center")}>
              <h2 className="m-0!">
                Perguntas <span>Frequentes</span>
              </h2>
            </div>

            <div>
              {calibration && calibration.faqs.length > 0 && (
                <>
                  {calibration.faqs
                    .toSorted((a, b) => a.sortOrder - b.sortOrder)
                    .map((faq, index) => (
                      <article
                        key={`${faq.question}-${index}`}
                        className={
                          index < calibration.faqs.length - 1
                            ? "border-project-sky mb-9 border-b pb-[16px]"
                            : ""
                        }
                      >
                        <h3 className="font-archivo text-project-navy mb-[15px] text-[28px] leading-8 font-semibold lg:text-[32px] lg:leading-9">
                          {faq.question}
                        </h3>

                        <div
                          className="page-content m-0! w-full"
                          dangerouslySetInnerHTML={{ __html: faq.answer }}
                        />
                      </article>
                    ))}
                </>
              )}
            </div>
          </div>
        </div>

        <Cta />
      </main>

      <Footer footerData={siteData.footer} />
    </>
  );
}

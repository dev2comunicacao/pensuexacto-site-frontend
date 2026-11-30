import { Breadcrumb } from "@/components/site/Breadcrumb";
import { Footer, type SiteFooterData } from "@/components/site/Footer";
import { Header, type SiteHeaderData } from "@/components/site/Header";
import { Cta } from "@/components/site/home/Cta";
import { Title } from "@/components/site/Title";
import { loadPublicCollectionServer, loadPublicServer } from "@/lib/load-public-server";
import { cn } from "@/utils";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

export const instant = false;

type PublicPageMetadata = {
  id: string;
  title: string;
  subtitle: string | null;
  content: string | null;
  image: string | null;
  faqs: { id: string; question: string; answer: string; sortOrder: number }[];
};
type PublicCalibration = {
  id: string;
  slug: string;
  title: string;
  image: string;
  sortOrder: number;
};
type SiteData = {
  header: SiteHeaderData;
  footer: SiteFooterData;
  page: PublicPageMetadata | null;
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
  page: null,
};

export const metadata: Metadata = {
  title: "Calibração de instrumentos",
  description: "Serviços de calibração acreditada RBC e rastreada para instrumentos de medição.",
};

export default async function CalibracaoPage() {
  const [header, footer, page, calibrations] = await Promise.all([
    loadPublicServer<SiteHeaderData>("/site-settings/public/header", defaultSiteData.header),
    loadPublicServer<SiteFooterData>("/site-settings/public/footer", defaultSiteData.footer),
    loadPublicServer<PublicPageMetadata | null>("/pages/public/calibracao", null),
    loadPublicCollectionServer<PublicCalibration>("/calibrations/public"),
  ]);
  const siteData: SiteData = { header, footer, page };
  const sortedCalibrations = Array.isArray(calibrations)
    ? calibrations.toSorted((a, b) => a.sortOrder - b.sortOrder)
    : [];

  return (
    <>
      <Header headerData={siteData.header} />

      <main>
        <Breadcrumb items={[{ label: "Sobre" }]} />

        <div className="container mt-10 px-3 lg:px-0">
          <Title
            tag={"CALIBRAÇÃO DE INSTRUMENTOS"}
            title={
              siteData.page?.subtitle ??
              "Calibração de Instrumentos <strong>Acreditada RBC</strong> e <span>Rastreada</span>"
            }
            className="mx-auto mb-10 max-w-[714px] text-center"
          />

          <div>
            {siteData.page?.content && (
              <div
                className="page-content w-full"
                dangerouslySetInnerHTML={{ __html: siteData.page.content }}
              />
            )}
          </div>

          <div className="grid grid-cols-1 gap-6.25 sm:grid-cols-2 lg:grid-cols-5">
            {sortedCalibrations.map((calibration) => (
              <article
                key={calibration.id}
                className="bg-project-surface w-full overflow-hidden rounded-[0px_0px_20px_20px] max-w-[220px] mx-auto"
              >
                <Link
                  href={`/calibracao/${encodeURIComponent(calibration.slug)}`}
                  className="block"
                >
                  <Image
                    src={`/api/public/calibrations/${encodeURIComponent(calibration.id)}/image/${encodeURIComponent(calibration.image.split("/").at(-1) ?? "")}`}
                    alt={calibration.title}
                    width={220}
                    height={140}
                    unoptimized
                    className="mx-auto h-[140px] w-[220px] object-contain"
                  />
                  <header className="flex min-h-15 w-full items-center justify-center px-5.5 py-2.25">
                    <h2 className="font-archivo text-project-navy text-center text-[18px] leading-5.5">
                      {calibration.title}
                    </h2>
                  </header>
                </Link>
              </article>
            ))}
          </div>
        </div>

        <div className="bg-project-border mt-15 rounded-[80px_80px_0px_0px] py-15">
          <div className="container px-3 lg:px-0">
            <div className={cn("section-title mb-10 text-center")}>
              <h2 className="m-0!">
                Perguntas <span>Frequentes</span>
              </h2>
            </div>

            <div>
              {siteData.page?.faqs?.map((faq, index) => (
                <article
                  key={faq.id}
                  className={
                    index < (siteData.page?.faqs.length ?? 0) - 1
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
            </div>
          </div>
        </div>

        <Cta />
      </main>

      <Footer footerData={siteData.footer} />
    </>
  );
}

import type { Metadata } from "next";
import { Breadcrumb } from "@/components/site/Breadcrumb";
import { Footer, type SiteFooterData } from "@/components/site/Footer";
import { Header, type SiteHeaderData } from "@/components/site/Header";
import { Cta } from "@/components/site/home/Cta";
import { type PublicPartner } from "@/components/site/home/Parceiros";
import { ManutencaoCorretivaIcon } from "@/components/site/icons/ManutencaoCorretivaIcon";
import { ManutencaoMicropipetaIcon } from "@/components/site/icons/ManutencaoMicropipetaIcon";
import { ManutencaoPreventivaIcon } from "@/components/site/icons/ManutencaoPreventivaIcon";
import { Title } from "@/components/site/Title";
import { loadPublicCollectionServer, loadPublicServer } from "@/lib/load-public-server";
import { cn } from "@/utils";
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
type SiteData = {
  header: SiteHeaderData;
  footer: SiteFooterData;
  page: PublicPageMetadata | null;
  partners: PublicPartner[];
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
  partners: [],
};

export const metadata: Metadata = {
  title: "Manutenção de instrumentos",
  description:
    "Serviços de manutenção preventiva e corretiva para instrumentos de medição e equipamentos laboratoriais.",
};

export default async function ManutencaoPage() {
  const [header, footer, page, partners] = await Promise.all([
    loadPublicServer<SiteHeaderData>("/site-settings/public/header", defaultSiteData.header),
    loadPublicServer<SiteFooterData>("/site-settings/public/footer", defaultSiteData.footer),
    loadPublicServer<PublicPageMetadata | null>("/pages/public/manutencao", null),
    loadPublicCollectionServer<PublicPartner>("/partners/public", defaultSiteData.partners),
  ]);
  const siteData: SiteData = {
    header,
    footer,
    page,
    partners: Array.isArray(partners) ? partners : [],
  };

  return (
    <>
      <Header headerData={siteData.header} />

      <main>
        <Breadcrumb items={[{ label: "Manutenção" }]} />

        <div className="container mt-10 px-3 lg:px-0">
          <Title
            tag={siteData.page?.title ?? "MANUTENÇÃO"}
            title={
              siteData.page?.subtitle ??
              "<strong>Reduza custos</strong> com manutenção e <span>evite paradas</span> inesperadas"
            }
            className="mx-auto mb-10 max-w-[708px] text-center"
          />

          {siteData.page?.content && (
            <div
              className="page-content w-full"
              dangerouslySetInnerHTML={{ __html: siteData.page.content }}
            />
          )}

          <div>
            <div className="bg-project-surface mx-auto mt-[30px] mb-[40px] w-full max-w-[720px] rounded-[0px_0px_20px_20px] px-[18px] py-[10px]">
              <ul className="flex flex-col justify-center gap-4.5 px-10 md:flex-row">
                <li className="page-sales-category max-w-[200px]">
                  <Link href="/manutencao/manutencao-preventiva">
                    <ManutencaoPreventivaIcon />
                    <span>Manutenção Preventiva</span>
                  </Link>
                </li>

                <li className="page-sales-category max-w-[200px]">
                  <Link href="/manutencao/manutencao-corretiva">
                    <ManutencaoCorretivaIcon />
                    <span>Manutenção Corretiva</span>
                  </Link>
                </li>

                <li className="page-sales-category max-w-[200px]">
                  <Link href="/manutencao/manutencao-micropipetas">
                    <ManutencaoMicropipetaIcon />
                    <span>Ajuste e Manutenção de Micropipetas</span>
                  </Link>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="bg-project-border rounded-[80px_80px_0px_0px] py-15">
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

import type { Metadata } from "next";
import { Breadcrumb } from "@/components/site/Breadcrumb";
import { Footer, type SiteFooterData } from "@/components/site/Footer";
import { Header, type SiteHeaderData } from "@/components/site/Header";
import { Certificacoes } from "@/components/site/home/Certificacoes";
import { Parceiros, type PublicPartner } from "@/components/site/home/Parceiros";
import { Mapa } from "@/components/site/Mapa";
import { Title } from "@/components/site/Title";
import { loadPublicCollectionServer, loadPublicServer } from "@/lib/load-public-server";
import Image from "next/image";

export const instant = false;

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

const principles = [
  {
    title: "Missão",
    color: "bg-[#036EF2]",
    description: (
      <p>
        Oferecer serviços de metrologia e sistema de gestão da qualidade baseado nos requisitos da
        NBR ISO/IEC 17025:2017 com imparcialidade e competência técnica assegurada, visando a
        maximização de resultados das organizações, a satisfação dos clientes e a melhoria dos
        nossos processos e índices de desempenho.
      </p>
    ),
    icon: (
      <>
        <Image src="/images/site/missao.png" alt="Missão" unoptimized width={100} height={100} />
      </>
    ),
  },
  {
    title: "Visão",
    color: "bg-[#10A6F4]",
    description: (
      <p>
        Ser referência no estado do Paraná no segmento de metrologia pela qualidade, confiabilidade,
        flexibilidade e transparência.
      </p>
    ),
    icon: (
      <>
        <Image src="/images/site/visao.png" alt="Visão" unoptimized width={100} height={100} />
      </>
    ),
  },
  {
    title: "Valores",
    color: "bg-[#0051FF]",
    description: (
      <ul className="list-none space-y-0">
        {[
          "Excelência nos serviços prestados",
          "Melhoria contínua dos processos e do sistema de gestão",
          "Preço justo e Bom atendimento",
          "Cumprimento dos prazos",
          "Comprometimento da equipe",
          "Imparcialidade e Confidencialidade",
          "Respeito e Valorização profissional de sua equipe",
        ].map((value) => (
          <li key={value} className="before:mr-1 before:text-[#10A6F4] before:content-['•']">
            {value}
          </li>
        ))}
      </ul>
    ),
    icon: (
      <>
        <Image src="/images/site/valores.png" alt="Visão" unoptimized width={100} height={100} />
      </>
    ),
  },
];

const defaults = {
  header: { logoUrl: null, menuItems: [] } as SiteHeaderData,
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
  } as SiteFooterData,
  partners: [] as PublicPartner[],
};

export const metadata: Metadata = {
  title: "Sobre a Pensu Exacto",
  description:
    "Conheça a Pensu Exacto, sua missão, valores e trajetória em serviços de metrologia e calibração.",
};

export default async function SobrePage() {
  const [header, footer, page, partners] = await Promise.all([
    loadPublicServer<SiteHeaderData>("/site-settings/public/header", defaults.header),
    loadPublicServer<SiteFooterData>("/site-settings/public/footer", defaults.footer),
    loadPublicServer<PublicPageMetadata | null>("/pages/public/sobre", null),
    loadPublicCollectionServer<PublicPartner>("/partners/public", defaults.partners),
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
        <Breadcrumb items={[{ label: "Sobre" }]} />

        <div className="container mt-10 px-3 lg:px-0">
          <Title
            tag={siteData.page?.title ?? "SOBRE"}
            title={
              siteData.page?.subtitle ??
              "Desde 2005 provendo serviços de <strong>calibração</strong> de <span>alta qualidade</span>"
            }
            className="mx-auto mb-10 max-w-[614px] text-center"
          />

          <section className="flex flex-col gap-10 lg:flex-row lg:gap-15">
            {siteData.page?.content && (
              <div
                className="page-content w-full max-w-150"
                dangerouslySetInnerHTML={{ __html: siteData.page.content }}
              />
            )}
            {siteData.page?.image && (
              <div className="relative aspect-[540/305] w-full max-w-[540px] overflow-hidden rounded-tr-[30px]">
                <Image
                  src={`/api/public${siteData.page.image}`}
                  alt={siteData.page.title}
                  fill
                  sizes="(max-width: 1024px) 100vw, 540px"
                  className="object-cover"
                />
              </div>
            )}
          </section>
        </div>

        <div className="bg-project-border mt-[40px]">
          <Certificacoes />
        </div>

        <section className="container px-3 py-12 lg:px-0 lg:py-16">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3 lg:gap-[60px]">
            {principles.map((principle) => (
              <article
                key={principle.title}
                className="relative min-h-[360px] bg-[#ECF0F4] px-[30px] pt-[57px] pb-[30px]"
                style={{ borderRadius: "0 30px 0 0" }}
              >
                <div
                  className={`absolute top-0 right-0 flex h-[100px] w-[100px] items-center justify-center text-white ${principle.color}`}
                  style={{ borderRadius: "0 30px 0 0" }}
                >
                  {principle.icon}
                </div>
                <h2 className="font-archivo text-project-sky mb-[15px] text-[40px] leading-[46px] italic">
                  {principle.title}
                </h2>
                <div className="font-archivo text-project-navy text-[18px] leading-[22px]">
                  {principle.description}
                </div>
              </article>
            ))}
          </div>
        </section>

        <div>
          <Parceiros partners={siteData.partners} />
        </div>

        <Mapa />
      </main>

      <Footer footerData={siteData.footer} />
    </>
  );
}

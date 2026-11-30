import type { Metadata } from "next";
import { Breadcrumb } from "@/components/site/Breadcrumb";
import { Footer, type SiteFooterData } from "@/components/site/Footer";
import { Header, type SiteHeaderData } from "@/components/site/Header";
import { Reasons } from "@/components/site/home/Reasons";
import { AnaliseCriticaIcon } from "@/components/site/icons/AnaliseCriticaIcon";
import { AuditoriaInternaIcon } from "@/components/site/icons/AuditoriaInternaIcon";
import { GestaoEquipamentosIcon } from "@/components/site/icons/GestaoEquipamentos";
import { GestaoLaboratorioIcon } from "@/components/site/icons/GestaoLaboratorioIcon";
import { ImplantacaoRBCIcon } from "@/components/site/icons/ImplantacaoRBCIcon";
import { TreinamentoCapacitacaoIcon } from "@/components/site/icons/TreinamentoCapacitacaoIcon";
import { SoliciteOrcamento } from "@/components/site/SoliciteOrcamento";
import { Title } from "@/components/site/Title";
import { loadPublicServer } from "@/lib/load-public-server";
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

const reasons = [
  {
    title: "Gestão de equipamentos e controle de calibrações",
    description:
      "Estruturação ou revisão do programa de calibração da empresa, definição de periodicidade por instrumento, organização do inventário de equipamentos e criação de rotinas de controle que evitam vencimentos e não-conformidades em auditorias.",
    icon: <GestaoEquipamentosIcon />,
  },
  {
    title: "Análise crítica de certificados de calibração",
    description:
      "Interpretação técnica dos certificados emitidos pelos laboratórios contratados pela empresa, verificando se os resultados estão dentro dos limites aceitáveis para cada uso e se o instrumento pode continuar em operação. Muitas empresas recebem os certificados, arquivam e nunca analisam o que está escrito neles.",
    icon: <AnaliseCriticaIcon />,
  },
  {
    title: "Gestão de rotina de laboratório",
    description:
      "Apoio à organização do dia a dia de laboratórios internos, cobrindo fluxo de recebimento e envio de instrumentos, controle de prazos, gestão de documentação metrológica e treinamento de equipes para manutenção dessas rotinas de forma independente.",
    icon: <GestaoLaboratorioIcon />,
  },
  {
    title: "Auditorias internas",
    description:
      "Condução de auditorias internas para verificar conformidade com a ISO/IEC 17025 ou com os requisitos do sistema de gestão da empresa, antes de avaliações externas ou como parte de um ciclo de melhoria contínua.",
    icon: <AuditoriaInternaIcon />,
  },
  {
    title: "Implantação normativa e acreditação RBC",
    description:
      "Suporte completo para laboratórios que estão iniciando o processo de acreditação ou que precisam adequar seu sistema de gestão a uma nova versão da norma, desde o diagnóstico inicial até a preparação para a avaliação do INMETRO.",
    icon: <ImplantacaoRBCIcon />,
  },
  {
    title: "Treinamentos e capacitação",
    description:
      "Formação de equipes em metrologia aplicada, interpretação de certificados de calibração, cálculo de incerteza de medição e rastreabilidade.",
    icon: <TreinamentoCapacitacaoIcon />,
  },
];

export const metadata: Metadata = {
  title: "Consultoria e treinamento em metrologia",
  description: "Consultoria técnica e treinamento em metrologia, calibração e gestão da qualidade.",
};

export default async function ConsultoriaPage() {
  const [header, footer, page] = await Promise.all([
    loadPublicServer<SiteHeaderData>("/site-settings/public/header", defaultSiteData.header),
    loadPublicServer<SiteFooterData>("/site-settings/public/footer", defaultSiteData.footer),
    loadPublicServer<PublicPageMetadata | null>("/pages/public/consultoria-e-treinamento", null),
  ]);
  const siteData: SiteData = { header, footer, page };

  return (
    <>
      <Header headerData={siteData.header} />

      <main>
        <Breadcrumb items={[{ label: "Consultoria e Treinamento" }]} />

        <div className="container mt-10 px-3 lg:px-0">
          <Title
            tag={siteData.page?.title ?? "CONSULTORIA"}
            title={
              siteData.page?.subtitle ??
              "Consultoria <strong>Especializada</strong> em <span>Metrologia e Gestão de Equipamentos</span>"
            }
            className="mx-auto mb-10 max-w-[740px] text-center"
          />

          <section className="flex flex-col gap-10 lg:flex-row lg:gap-[60px]">
            {siteData.page?.content && (
              <div
                className="page-content w-full max-w-[600px]"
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

          <div className="mt-[60px] mb-[30px]">
            <h2 className="font-archivo text-project-navy mb-[15px] text-[32px] leading-[36px] font-semibold">
              O que fazemos
            </h2>

            <div className="page-content">
              <p>
                Nossos serviços de consultoria atendem tanto laboratórios em processo de acreditação
                quanto empresas que simplesmente precisam organizar e melhorar o controle dos seus
                instrumentos de medição.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-[30px] lg:grid-cols-3">
            {reasons.map((reason) => (
              <Reasons
                key={reason.title}
                title={reason.title}
                description={reason.description}
                icon={reason.icon}
              />
            ))}
          </div>

          <div className="my-15 flex flex-col gap-[20px] lg:flex-row lg:gap-[60px]">
            <div className="w-full max-w-[900px]">
              <h2 className="font-archivo text-project-navy mb-[15px] text-[32px] leading-[36px] font-semibold">
                Para quem é a consultoria
              </h2>

              <div className="page-content">
                <p>
                  Atendemos laboratórios acreditados ou em processo de acreditação, laboratórios
                  internos de empresas industriais, áreas de qualidade que precisam estruturar o
                  controle metrológico e gestores que recebem certificados de calibração sem saber
                  exatamente o que fazer com eles. O atendimento pode ser presencial ou remoto.{" "}
                </p>
                <p>
                  Entre em contato para descrever sua situação - avaliamos o cenário e apresentamos
                  uma proposta com escopo e cronograma definidos.
                </p>
              </div>
            </div>

            <SoliciteOrcamento />
          </div>
        </div>
      </main>

      <Footer footerData={siteData.footer} />
    </>
  );
}

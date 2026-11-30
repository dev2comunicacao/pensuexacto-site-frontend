import { loadPublicServer } from "@/lib/load-public-server";

import { Breadcrumb } from "@/components/site/Breadcrumb";
import { Footer, type SiteFooterData } from "@/components/site/Footer";
import { Header, type SiteHeaderData } from "@/components/site/Header";
import { Cta } from "@/components/site/home/Cta";
import { Reasons } from "@/components/site/home/Reasons";
import { AgitadoresIcon } from "@/components/site/icons/Manutencao/AgitadoresIcon";
import { AutoclavesIcon } from "@/components/site/icons/Manutencao/AutoclavesIcon";
import { BalancasIcon } from "@/components/site/icons/Manutencao/BalancasIcon";
import { CabinesIcon } from "@/components/site/icons/Manutencao/CabinesIcon";
import { CentrifugasIcon } from "@/components/site/icons/Manutencao/CentrifugasIcon";
import { CertificadoIcon } from "@/components/site/icons/Manutencao/CertificadoIcon";
import { CondutivimentrosIcon } from "@/components/site/icons/Manutencao/CondutivimentrosIcon";
import { FarmaciasIcon } from "@/components/site/icons/Manutencao/FarmaciasIcon";
import { HomogeneizadoresIcon } from "@/components/site/icons/Manutencao/HomogeneizadoresIcon";
import { IncubadorasIcon } from "@/components/site/icons/Manutencao/IncubadorasIcon";
import { IndustriasIcon } from "@/components/site/icons/Manutencao/IndustriasIcon";
import { LaboratoriosIcon } from "@/components/site/icons/Manutencao/LaboratoriosIcon";
import { MeiosTermicosIcon } from "@/components/site/icons/Manutencao/MeiosTermicosIcon";
import { MicroscopiosIcon } from "@/components/site/icons/Manutencao/MicroscopiosIcon";
import { OsmoseIcon } from "@/components/site/icons/Manutencao/OsmoseIcon";
import { PhmetrosIcon } from "@/components/site/icons/Manutencao/PhmetrosIcon";
import { PontoFusaoIcon } from "@/components/site/icons/Manutencao/PontoFusaoIcon";
import { PorqueContratar } from "@/components/site/PorqueContratar";
import { SoliciteOrcamento } from "@/components/site/SoliciteOrcamento";
import { Title } from "@/components/site/Title";
import Link from "next/link";

export const instant = false;

type SiteData = {
  header: SiteHeaderData;
  footer: SiteFooterData;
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

const equipamentos = [
  {
    title: "Agitadores (magnéticos, vórtex e centrífugos)",
    icon: (
      <>
        <AgitadoresIcon />
      </>
    ),
  },
  {
    title: "Autoclaves",
    icon: (
      <>
        <AutoclavesIcon />
      </>
    ),
  },
  {
    title: "Balanças",
    icon: (
      <>
        <BalancasIcon />
      </>
    ),
  },
  {
    title: "Cabines (segurança biológica, capelas de exaustão e câmaras assépticas)",
    icon: (
      <>
        <CabinesIcon />
      </>
    ),
  },
  {
    title: "Centrífugas",
    icon: (
      <>
        <CentrifugasIcon />
      </>
    ),
  },
  {
    title: "Condutivímetros",
    icon: (
      <>
        <CondutivimentrosIcon />
      </>
    ),
  },
  {
    title: "Homogeneizadores",
    icon: (
      <>
        <HomogeneizadoresIcon />
      </>
    ),
  },
  {
    title: "Incubadoras",
    icon: (
      <>
        <IncubadorasIcon />
      </>
    ),
  },
  {
    title: "Meios térmicos",
    icon: (
      <>
        <MeiosTermicosIcon />
      </>
    ),
  },
  {
    title: "Microscópios",
    icon: (
      <>
        <MicroscopiosIcon />
      </>
    ),
  },
  {
    title: "Sistemas de osmose",
    icon: (
      <>
        <OsmoseIcon />
      </>
    ),
  },
  {
    title: "pHmetros",
    icon: (
      <>
        <PhmetrosIcon />
      </>
    ),
  },
  {
    title: "Equipamentos de ponto de fusão",
    icon: (
      <>
        <PontoFusaoIcon />
      </>
    ),
  },
];

const reasons = [
  {
    title: "Farmácias e farmácias de manipulação:",
    description:
      "Equipamentos parados interrompem a rotina de manipulação e controle de qualidade, atrasando entregas e comprometendo prazos.",
    icon: <FarmaciasIcon />,
  },
  {
    title: "Laboratórios de análise e pesquisa",
    description:
      "Falhas em centrífugas, incubadoras ou sistemas de osmose comprometem ensaios inteiros e podem invalidar resultados já em andamento.",
    icon: <LaboratoriosIcon />,
  },
  {
    title: "Indústrias",
    description:
      "Paradas não programadas em agitadores, balanças ou cabines de exaustão afetam diretamente a produção e geram custos com retrabalho;",
    icon: <IndustriasIcon />,
  },
  {
    title: "Empresas certificadas ISO 9001 ou ISO 17025",
    description:
      "Um programa de manutenção documentado é frequentemente exigido em auditorias, junto com o programa de calibração.",
    icon: <CertificadoIcon />,
  },
];

export default async function ManutencaoPreventivaPage() {
  const [header, footer] = await Promise.all([
    loadPublicServer<SiteHeaderData>("/site-settings/public/header", defaultSiteData.header),
    loadPublicServer<SiteFooterData>("/site-settings/public/footer", defaultSiteData.footer),
  ]);
  const siteData: SiteData = { header, footer };

  return (
    <>
      <Header headerData={siteData.header} />

      <main>
        <Breadcrumb
          items={[{ href: "/manutencao", label: "Manutenção" }, { label: "Manutenção Preventiva" }]}
        />

        <div className="container mt-10 px-3 lg:px-0">
          <Link
            href="/manutencao"
            className="font-archivo text-project-navy text-[16px] leading-[20px]"
          >
            {"<"} voltar
          </Link>

          <Title
            tag="MANUTENÇÃO"
            title="Manutenção <strong>Preventiva:</strong> corrija <span>antes da falha</span>"
            className="mx-auto mb-10 max-w-[600px] text-center"
          />

          <div className="gap-[60px] md:flex">
            <div className="w-full max-w-[900px]">
              <div className="page-content">
                <p>
                  A manutenção preventiva tem como objetivo reduzir falhas, aumentar a vida útil dos
                  equipamentos e garantir seu desempenho e confiabilidade. O serviço inclui
                  inspeções, limpeza, ajustes, lubrificação e substituição preventiva de componentes
                  - realizados antes que um problema apareça, e não depois.
                </p>
                <p>
                  <strong>Equipamentos atendidos:</strong>
                </p>
              </div>

              <div className="grid grid-cols-2 gap-[12px] lg:grid-cols-4">
                {equipamentos.map((equipamento, index) => (
                  <div
                    className="bg-project-surface min-h-46.25 w-full rounded-lg px-3.25 pt-5 pb-4 text-center"
                    key={index}
                  >
                    <div className="text-project-sky mb-2.5 flex justify-center">
                      {equipamento.icon}
                    </div>

                    <h4 className="font-archivo text-project-navy m-0 text-[16px] leading-5 md:text-[18px] md:leading-5.5">
                      {equipamento.title}
                    </h4>
                  </div>
                ))}
              </div>

              <div className="page-content mt-15">
                <h2>Por que investir em manutenção regular?</h2>

                <p>
                  Equipamentos de laboratório trabalham em condições exigentes: uso contínuo,
                  produtos químicos, variação de temperatura e manuseio frequente. Com o tempo, isso
                  desgasta peças, suja sensores e desalinha mecanismos - mesmo quando o equipamento
                  continua ligando e aparentando funcionar normalmente.
                </p>
                <p>
                  As consequências de negligenciar a manutenção variam por setor, mas costumam gerar
                  os mesmos tipos de prejuízo:
                </p>
              </div>

              <div className="grid grid-cols-1 gap-[30px] lg:grid-cols-2">
                {reasons.map((reason) => (
                  <Reasons
                    key={reason.title}
                    title={reason.title}
                    description={reason.description}
                    icon={reason.icon}
                  />
                ))}
              </div>

              <div className="page-content mt-7.5">
                <p>
                  <strong>Manutenção preventiva não é um custo</strong> - é a forma mais barata de
                  evitar uma parada não planejada, um reparo emergencial ou a substituição precoce
                  de um equipamento caro.
                </p>
              </div>
            </div>

            <aside className="w-full flex-1">
              <div className="sticky top-[150px]">
                <nav
                  aria-label="Serviços em manutenção"
                  className="bg-project-border mb-6 rounded-[10px_10px_10px_0] px-5 py-7.5"
                >
                  <h2 className="font-archivo text-project-black mb-[10px] text-center text-[20px] leading-6.5 font-medium">
                    Serviços em
                    <br />
                    Manutenção:
                  </h2>
                  <ul className="font-archivo text-project-navy space-y-2 text-[18px] leading-5.5">
                    <li>
                      <Link
                        href="/manutencao/manutencao-preventiva"
                        aria-current="page"
                        className="text-project-sky"
                      >
                        <span aria-hidden="true">• </span>Manutenção Preventiva
                      </Link>
                    </li>
                    <li>
                      <Link href="/manutencao/manutencao-corretiva" className="hover:underline">
                        <span aria-hidden="true" className="text-project-sky">
                          •{" "}
                        </span>
                        Manutenção Corretiva
                      </Link>
                    </li>
                    <li>
                      <Link href="/manutencao/manutencao-micropipetas" className="hover:underline">
                        <span aria-hidden="true" className="text-project-sky">
                          •{" "}
                        </span>
                        Ajustes e Manutenção de Micropipetas
                      </Link>
                    </li>
                  </ul>
                </nav>

                <SoliciteOrcamento />
              </div>
            </aside>
          </div>
        </div>

        <PorqueContratar />

        <Cta />
      </main>

      <Footer footerData={siteData.footer} />
    </>
  );
}

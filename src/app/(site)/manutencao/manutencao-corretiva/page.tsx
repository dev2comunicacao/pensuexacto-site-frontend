import { loadPublicServer } from "@/lib/load-public-server";
import { Breadcrumb } from "@/components/site/Breadcrumb";
import { Footer, type SiteFooterData } from "@/components/site/Footer";
import { Header, type SiteHeaderData } from "@/components/site/Header";
import { Cta } from "@/components/site/home/Cta";
import { HomeIcon } from "@/components/site/icons/HomeIcon";
import { UsersIcon } from "@/components/site/icons/UsersIcon";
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

export default async function ManutencaoCorretivaPage() {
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
            title="Manutenção <strong>Corretiva:</strong> restabeleça <span>sua operação</span> com segurança"
            className="mx-auto mb-10 max-w-[638px] text-center"
          />

          <div className="gap-[60px] md:flex">
            <div className="w-full max-w-[900px]">
              <div className="page-content">
                <p>
                  Quando ocorre uma falha ou perda de desempenho, realizamos o diagnóstico e a
                  correção do equipamento, utilizando peças de qualidade e procedimentos técnicos
                  para restabelecer sua operação com segurança.
                </p>
              </div>

              <div className="flex flex-col gap-10 lg:flex-row">
                <article
                  className="w-full bg-white p-[30px] shadow-[0px_3px_6px_#00000029]"
                  style={{
                    backgroundImage: "url(/images/site/realizada-internamente.png)",
                    backgroundRepeat: "no-repeat",
                    backgroundSize: "cover",
                  }}
                >
                  <header className="mb-[14px]">
                    <h2 className="flex gap-[10px]">
                      <HomeIcon />
                      <span className="font-archivo text-project-black text-[18px] leading-[24px] font-medium lg:text-[20px] lg:leading-[26px]">
                        Realizada
                        <br /> internamente:
                      </span>
                    </h2>
                  </header>

                  <ul>
                    <li className="font-archivo text-project-navy text-[20px] leading-[26px] font-light">
                      <span aria-hidden="true" className="text-project-sky">
                        •{" "}
                      </span>{" "}
                      Agitadores
                    </li>
                    <li className="font-archivo text-project-navy text-[20px] leading-[26px] font-light">
                      <span aria-hidden="true" className="text-project-sky">
                        •{" "}
                      </span>{" "}
                      Centrífugas
                    </li>
                    <li className="font-archivo text-project-navy text-[20px] leading-[26px] font-light">
                      <span aria-hidden="true" className="text-project-sky">
                        •{" "}
                      </span>{" "}
                      Condutivímetros
                    </li>
                    <li className="font-archivo text-project-navy text-[20px] leading-[26px] font-light">
                      <span aria-hidden="true" className="text-project-sky">
                        •{" "}
                      </span>{" "}
                      pHmetros
                    </li>
                    <li className="font-archivo text-project-navy text-[20px] leading-[26px] font-light">
                      <span aria-hidden="true" className="text-project-sky">
                        •{" "}
                      </span>{" "}
                      Equipamentos de
                      <br /> ponto de fusão
                    </li>
                  </ul>
                </article>

                <article
                  className="w-full bg-white p-[30px] shadow-[0px_3px_6px_#00000029]"
                  style={{
                    backgroundImage: "url(/images/site/realizada-parceiros.png)",
                    backgroundRepeat: "no-repeat",
                    backgroundSize: "cover",
                  }}
                >
                  <header className="mb-[14px]">
                    <h2 className="flex gap-[10px]">
                      <UsersIcon />
                      <span className="font-archivo text-project-black text-[18px] leading-[24px] font-medium lg:text-[20px] lg:leading-[26px]">
                        Realizada por parceiros
                        <br /> especializados:
                      </span>
                    </h2>
                  </header>

                  <ul>
                    <li className="font-archivo text-project-navy text-[20px] leading-[26px] font-light">
                      <span aria-hidden="true" className="text-project-sky">
                        •{" "}
                      </span>{" "}
                      Balanças
                    </li>
                    <li className="font-archivo text-project-navy text-[20px] leading-[26px] font-light">
                      <span aria-hidden="true" className="text-project-sky">
                        •{" "}
                      </span>{" "}
                      Meios térmicos
                    </li>
                    <li className="font-archivo text-project-navy text-[20px] leading-[26px] font-light">
                      <span aria-hidden="true" className="text-project-sky">
                        •{" "}
                      </span>{" "}
                      Microscópios
                    </li>
                    <li className="font-archivo text-project-navy text-[20px] leading-[26px] font-light">
                      <span aria-hidden="true" className="text-project-sky">
                        •{" "}
                      </span>{" "}
                      Durômetros
                    </li>
                    <li className="font-archivo text-project-navy text-[20px] leading-[26px] font-light">
                      <span aria-hidden="true" className="text-project-sky">
                        •{" "}
                      </span>{" "}
                      Homogeneizadores
                    </li>
                    <li className="font-archivo text-project-navy text-[20px] leading-[26px] font-light">
                      <span aria-hidden="true" className="text-project-sky">
                        •{" "}
                      </span>{" "}
                      Sistemas de osmose
                    </li>
                  </ul>
                </article>
              </div>

              <div className="page-content mt-7.5">
                <p>
                  Em ambos os casos, você tem um único ponto de contato: nós coordenamos o
                  diagnóstico, o reparo - interno ou via parceiro - e a devolução do equipamento em
                  condição de uso.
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
                      <Link href="/manutencao/manutencao-preventiva" className="hover:underline">
                        <span aria-hidden="true" className="text-project-sky">
                          •{" "}
                        </span>
                        Manutenção Preventiva
                      </Link>
                    </li>
                    <li>
                      <Link
                        href="/manutencao/manutencao-corretiva"
                        aria-current="page"
                        className="text-project-sky"
                      >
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

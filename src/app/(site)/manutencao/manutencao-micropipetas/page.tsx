import { loadPublicServer } from "@/lib/load-public-server";
import { Breadcrumb } from "@/components/site/Breadcrumb";
import { Footer, type SiteFooterData } from "@/components/site/Footer";
import { Header, type SiteHeaderData } from "@/components/site/Header";
import { Cta } from "@/components/site/home/Cta";
import { PorqueContratar } from "@/components/site/PorqueContratar";
import { SoliciteOrcamento } from "@/components/site/SoliciteOrcamento";
import { Title } from "@/components/site/Title";
import Image from "next/image";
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

const servicos = [
  {
    title: "Limpeza interna e externa",
    icon: (
      <>
        <svg xmlns="http://www.w3.org/2000/svg" width="25" height="25" viewBox="0 0 25 25">
          <g id="Grupo_25300" data-name="Grupo 25300" transform="translate(-371 -504)">
            <rect
              id="Retângulo_5098"
              data-name="Retângulo 5098"
              width="25"
              height="25"
              transform="translate(371 504)"
              fill="none"
            />
            <path
              id="Caminho_3105"
              data-name="Caminho 3105"
              d="M7.955,26.864l2.136-4.682,4.682-2.136-4.682-2.136L7.955,13.227,5.818,17.909,1.136,20.045l4.682,2.136Zm10.091-8.955,2.477-5.477L26,9.955,20.523,7.477,18.045,2,15.568,7.477,10.091,9.955l5.477,2.477Z"
              transform="translate(369.918 502)"
              fill="#10a6f4"
            />
          </g>
        </svg>
      </>
    ),
  },
  {
    title: "Lubrificação",
    icon: (
      <>
        <svg xmlns="http://www.w3.org/2000/svg" width="25" height="25" viewBox="0 0 25 25">
          <g id="Grupo_25299" data-name="Grupo 25299" transform="translate(-597 -505)">
            <rect
              id="Retângulo_5099"
              data-name="Retângulo 5099"
              width="25"
              height="25"
              transform="translate(597 505)"
              fill="none"
            />
            <path
              id="Caminho_3088"
              data-name="Caminho 3088"
              d="M14,2Q4.006,10.531,4,16.75a10,10,0,1,0,20,0Q24,10.525,14,2Zm0,22.5a7.443,7.443,0,0,1-7.5-7.75c0-2.925,2.437-6.8,7.5-11.425,5.063,4.625,7.5,8.487,7.5,11.425A7.443,7.443,0,0,1,14,24.5ZM8.788,17a.939.939,0,0,1,.925.775,4.235,4.235,0,0,0,4.55,3.587.939.939,0,1,1,.087,1.875,6.091,6.091,0,0,1-6.488-5.15A.938.938,0,0,1,8.788,17Z"
              transform="translate(596 503)"
              fill="#10a6f4"
            />
          </g>
        </svg>
      </>
    ),
  },
  {
    title: "Substituição de filtros",
    icon: (
      <>
        <svg xmlns="http://www.w3.org/2000/svg" width="25" height="25" viewBox="0 0 25 25">
          <g id="Grupo_25298" data-name="Grupo 25298" transform="translate(-823 -505)">
            <rect
              id="Retângulo_5100"
              data-name="Retângulo 5100"
              width="25"
              height="25"
              transform="translate(823 505)"
              fill="none"
            />
            <path
              id="Caminho_3104"
              data-name="Caminho 3104"
              d="M24.5,4H4.5A2.507,2.507,0,0,0,2,6.5v15A2.507,2.507,0,0,0,4.5,24h20A2.507,2.507,0,0,0,27,21.5V6.5A2.507,2.507,0,0,0,24.5,4Zm-15,8.75h-5V6.5h5Zm7.5,0H12V6.5h5Zm7.5,0h-5V6.5h5ZM9.5,21.5h-5V15.25h5Zm7.5,0H12V15.25h5Zm7.5,0h-5V15.25h5Z"
              transform="translate(850 503) rotate(90)"
              fill="#10a6f4"
            />
          </g>
        </svg>
      </>
    ),
  },
  {
    title: "Ajustes mecânicos e funcionais",
    icon: (
      <>
        <svg xmlns="http://www.w3.org/2000/svg" width="25" height="25" viewBox="0 0 25 25">
          <g id="Grupo_25297" data-name="Grupo 25297" transform="translate(-1049 -504)">
            <rect
              id="Retângulo_5101"
              data-name="Retângulo 5101"
              width="25"
              height="25"
              transform="translate(1049 504)"
              fill="none"
            />
            <path
              id="Caminho_3103"
              data-name="Caminho 3103"
              d="M1.341,21.457,11.7,11.131a7.4,7.4,0,0,1,11.261-8.7L18.58,6.81l1.62,1.6,4.37-4.355a7.358,7.358,0,0,1-.742,9.575,7.438,7.438,0,0,1-7.861,1.683L5.574,25.676a1.139,1.139,0,0,1-1.609,0L1.341,23.06A1.11,1.11,0,0,1,1.341,21.457Zm3.423,1.819L15.557,12.519a5,5,0,0,0,2.282.932,5.111,5.111,0,0,0,5.876-5.333l-3.526,3.514L15.351,6.81,18.877,3.3a5.154,5.154,0,0,0-3.925,1.49,5.071,5.071,0,0,0-1.415,4.5,4.938,4.938,0,0,0,1,2.229L3.759,22.264Z"
              transform="translate(1048.001 502.992)"
              fill="#10a6f4"
            />
          </g>
        </svg>
      </>
    ),
  },
];

export default async function ManutencaoMicropipetaPage() {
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
            title="Ajuste e <strong>Manutenção</strong> de <span>Micropipetas</span>"
            className="mx-auto mb-10 max-w-[670px] text-center"
          />

          <div className="gap-[60px] md:flex">
            <div className="w-full max-w-[900px]">
              <div className="page-content">
                <p>
                  Além da calibração, realizamos serviços de manutenção para garantir o correto
                  funcionamento das micropipetas, aumentando sua confiabilidade e prolongando sua
                  vida útil.
                </p>
                <p>
                  É comum que uma micropipeta perca precisão não por defeito de calibração, mas por
                  desgaste físico simples - e a manutenção resolve exatamente esse tipo de problema.
                </p>
                <p>
                  <strong>Serviços realizados:</strong>
                </p>
              </div>

              <div className="grid grid-cols-1 gap-[6px] sm:grid-cols-2 xl:grid-cols-4">
                {servicos.map((servico) => (
                  <article
                    key={servico.title}
                    className="mx-auto max-w-[220px] overflow-hidden rounded-[20px_20px_0_0] bg-[#ECF0F4] lg:max-w-[100%]"
                  >
                    <div className="flex min-h-[60px] items-center gap-[10px] px-[15px] py-[8px]">
                      <span
                        aria-hidden="true"
                        className="text-project-sky shrink-0 text-[25px] leading-none"
                      >
                        {servico.icon}
                      </span>
                      <h3 className="font-archivo text-project-navy text-[18px] leading-[22px] font-normal">
                        {servico.title}
                      </h3>
                    </div>

                    <Image
                      src="/images/site/marcacao.png"
                      width={220}
                      height={140}
                      alt={servico.title}
                    />
                  </article>
                ))}
              </div>

              <div className="page-content mt-7.5">
                <p>
                  Recomendamos aliar a manutenção de micropipetas à calibração periódica: o
                  instrumento sai do nosso laboratório limpo, ajustado e com certificado de
                  calibração válido.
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
                      <Link href="/manutencao/manutencao-corretiva" className="hover:underline">
                        <span aria-hidden="true" className="text-project-sky">
                          •{" "}
                        </span>
                        Manutenção Corretiva
                      </Link>
                    </li>
                    <li>
                      <Link
                        href="/manutencao/manutencao-micropipetas"
                        aria-current="page"
                        className="text-project-sky"
                      >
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

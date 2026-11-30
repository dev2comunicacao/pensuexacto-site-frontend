import Link from "next/link";
import { Title } from "../Title";
import { CalibracaoIcon } from "../icons/CalibracaoIcon";
import { ConsultoriaIcon } from "../icons/ConsultoriaIcon";
import { ManutencaoIcon } from "../icons/ManutencaoIcon";
import { VendaIcon } from "../icons/VendaIcon";

const solutions = [
  {
    title: "Calibração nas\nGrandezas",
    description: "Massa, Pressão, Temperatura e Umidade, Volume e Massa Específica, Físico-Química",
    color: "bg-[#00AAFF]",
    icon: "calibration",
    link: "/calibracao",
  },
  {
    title: "Consultoria e\nTreinamento",
    description: "Larga expertise em consultoria de processos e qualidade",
    color: "bg-[#036EF2]",
    icon: "consulting",
    link: "/consultoria-e-treinamento",
  },
  {
    title: "Manutenção Preventiva\ne Corretiva",
    description: "Reduza custos com manutenção e evite paradas inesperadas",
    color: "bg-[#0051FF]",
    icon: "maintenance",
    link: "/manutencao",
  },
  {
    title: "Venda de\nEquipamentos",
    description: "Escolha o equipamento mais adequado para as necessidades da empresa",
    color: "bg-[#00AAFF]",
    icon: "equipment",
    link: "/vendas",
  },
] as const;

function SolutionIcon({ kind }: { kind: (typeof solutions)[number]["icon"] }) {
  if (kind === "calibration") {
    return (
      <CalibracaoIcon />
    );
  }

  if (kind === "consulting") {
    return (
      <ConsultoriaIcon />
    );
  }

  if (kind === "maintenance") {
    return (
      <ManutencaoIcon />
    );
  }

  return (
    <VendaIcon />
  );
}

export function Solucoes() {
  return (
    <section className="bg-project-border">
      <div className="container px-3 lg:px-0 py-15">
        <Title
          tag="TODAS AS SOLUÇÕES"
          title="Conheça os <strong>produtos e serviços</strong> oferecidos pela <span>Pensu Exactu</span>"
          className="text-center max-w-150 mx-auto"
        />

        <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {solutions.map((solution) => (
            <article key={solution.title} className={`${solution.color} flex min-h-[295px] flex-col items-center rounded-[0_30px_0_0] px-[23px] py-[25px] text-white`}>
              <Link href={solution.link}>
                <div className="flex justify-center">
                  <SolutionIcon kind={solution.icon} />
                </div>

                <h2 className="my-[15px] whitespace-pre-line text-center font-archivo text-[22px] leading-[26px] font-normal">
                  {solution.title}
                </h2>

                <p className="mb-[21px] text-center font-archivo text-[18px] leading-5 font-normal">
                  {solution.description}
                </p>

                <div className="flex justify-center">
                  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="16" viewBox="0 0 20 16">
                    <path id="Caminho_2769" data-name="Caminho 2769" d="M12,4,10.59,5.41,16.17,11H0v2H16.17l-5.58,5.59L12,20l8-8Z" transform="translate(0 -4)" fill="#fff" />
                  </svg>
                </div>
              </Link>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}

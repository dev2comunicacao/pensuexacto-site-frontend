import Link from "next/link";
import { Title } from "../Title";

const reasons = [
  {
    title: "Confiabilidade\ngarantida",
    description: "Somos acreditados pela RBC, assegurando resultados rastreáveis e reconhecidos.",
  },
  {
    title: "Conformidade com normas",
    description: "Atendemos aos requisitos da ISO/IEC 17025, facilitando auditorias e certificações.",
  },
  {
    title: "Equipe\nespecializada",
    description: "Profissionais qualificados que garantem calibrações precisas e seguras.",
  },
  {
    title: "Prevenção de falhas e economia",
    description: "A identificação prévia de falhas reduz custos com manutenção e evita paradas inesperadas.",
  },
  {
    title: "Atendimento às exigências regulatórias",
    description: "Nossos serviços são alinhados às demandas de órgãos como ANVISA e MAPA.",
  },
  {
    title: "Credibilidade para o seu negócio",
    description: "Contratar a Pensu Exactu reforça o compromisso da sua empresa com a qualidade.",
  },
];

export function PorqueEscolher() {
  return (
    <section className="bg-[url('/images/site/bg-porque.png')] bg-cover bg-center px-3 py-15 lg:px-0">
      <div className="container">
        <Title
          tag="PORQUÊ ESCOLHER A PENSU EXACTU"
          title="Reforçe o compromisso com <strong>qualidade, controle e confiabilidade</strong> da <span>sua empresa</span>"
          className="text-center max-w-[745px] mx-auto"
        />

        <div className="mt-10 grid grid-cols-1 gap-5 lg:grid-cols-[286px_minmax(0,1fr)]">
          <article className="rounded-[0_40px_0_0] font-archivo bg-white p-5 shadow-[0px_2px_4px_#00000029] sm:p-[30px]">
            <h2 className="text-[28px] leading-[34px] font-semibold text-project-navy sm:text-[32px] sm:leading-9">
              +20 anos de experiência
            </h2>
            <h3 className="mt-[5px] text-[20px] leading-[26px] font-medium text-project-black">
              Imparcialidade e competência técnica assegurada
            </h3>
            <p className="mt-[10px] text-[16px] leading-5 font-normal text-project-navy">
              Desde 2005 a Pensu Exactu provê serviços de metrologia e sistema de gestão da qualidade com excelência técnica e imparcialidade, contribuindo para melhores resultados nas organizações.
            </p>
          </article>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {reasons.map((reason) => (
              <article key={reason.title} className="rounded-[0_40px_0_0] bg-project-surface px-5 pt-5 pb-6 sm:px-[30px] sm:pt-[25px] sm:pb-[30px]">
                <h3 className="whitespace-pre-line font-archivo text-[20px] leading-[26px] font-medium text-project-black">
                  {reason.title}
                </h3>
                <p className="font-archivo mt-2 text-[16px] leading-5 font-normal text-project-navy">
                  {reason.description}
                </p>
              </article>
            ))}
          </div>
        </div>

        <div className="flex justify-center mt-10">
          <Link href="/sobre" className="button bg-bluedark">
            Saiba mais Sobre
          </Link>
        </div>
      </div>
    </section>
  )
}

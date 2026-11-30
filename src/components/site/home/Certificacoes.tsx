import Image from "next/image";
import Link from "next/link";
import { Title } from "../Title";
import { CertificationSealIcon } from "../icons/CertificationSealIcon";

export function Certificacoes() {
  return (
    <section className="pt-10">
      <div className="container grid grid-cols-1 px-3 pb-7 lg:grid-cols-[240px_minmax(0,1fr)] lg:px-0">
        <div className="hidden lg:block" />
        <Title
          tag="CERTIFICAÇÕES"
          title="Nossas certificações são <strong>reconhecimentos</strong> da nossa <span>visão estratégica</span>"
          className="max-w-[771px]"
        />
      </div>

      <div className="bg-project-deep-navy min-h-[332px] rounded-[0_0_40px_40px] lg:h-[332px] lg:rounded-[0_0_80px_80px]">
        <div className="relative container grid grid-cols-1 gap-[30px] px-3 pt-[40px] pb-[30px] lg:min-h-[332px] lg:grid-cols-[155px_minmax(0,1fr)] lg:gap-[85px] lg:px-0">
          <div className="relative z-10 mx-auto -mt-14 lg:absolute lg:top-[-90px] lg:left-0 lg:mx-0 lg:mt-0">
            <Image
              src="/images/site/selo-calibracao.png"
              alt="Selo de acreditação de calibração NBR ISO/IEC 17025, CAL 0383"
              width={155}
              height={260}
              className="h-[260px] w-[155px] object-contain"
            />
          </div>

          <div className="flex flex-col justify-center text-white lg:col-start-2">
            <p className="font-archivo text-[16px] leading-5 font-light sm:text-[20px] sm:leading-[26px]">
              Nosso Laboratório, o{" "}
              <strong className="font-semibold">Centro de Calibração Pensu Exactu</strong>, está
              acreditado a Rede Brasileira de Calibração{" "}
              <strong className="font-semibold">(RBC)</strong> e atende aos requisitos da{" "}
              <strong className="font-semibold">CGCRE</strong> (Coordenação Geral de Acreditação do
              Inmetro) por meio da <strong className="font-semibold">NBR ISO/IEC 17025:2017</strong>
              , mais alto reconhecimento técnico para laboratórios de calibração. Atende às
              exigências da <strong className="font-semibold">ANVISA, MAPA</strong> e outras
              entidades regulamentadoras quanto à calibração de equipamentos de medição.
            </p>

            <div className="mt-[30px] mb-[40px] grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-[150px]">
              <div className="font-archivo flex items-center gap-3 text-[16px] leading-5 font-light sm:text-[18px]">
                <CertificationSealIcon className="h-[40px] w-[40px]" />
                <p className="w-full max-w-[250px]">
                  Competência, imparcialidade e confiabilidade dos resultados
                </p>
              </div>

              <div className="font-archivo flex items-center gap-3 text-[16px] leading-5 font-light sm:text-[18px]">
                <CertificationSealIcon className="h-[40px] w-[40px]" />
                <p className="w-full max-w-[350px]">
                  Certificados com rastreabilidade e validade reconhecida no Brasil e exterior
                </p>
              </div>
            </div>

            <div className="flex justify-center">
              <Link href="/documentacao" className="button bg-buttonwhite">
                Ver Documentação
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

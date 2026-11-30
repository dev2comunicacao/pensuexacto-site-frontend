import Link from "next/dist/client/link";
import Image from "next/image";
import { Title } from "../Title";

export function Calibracao() {
  return (
    <section className="container px-3 py-15 lg:px-0">
      <Title
        tag="CALIBRAÇÃO DE ALTA QUALIDADE"
        title="Calibração de <strong>instrumentos de medição</strong> com garantia de <span>conformidade e precisão</span>"
        subtitle="Atendemos empresas em diversos setores. Confira algumas das grandezas:"
        className="mx-auto max-w-[798px] text-center"
      />

      <div className="mt-10 grid grid-cols-2 gap-[25px] md:grid-cols-3 lg:grid-cols-5">
        <article className="bg-project-surface w-full rounded-[0px_0px_20px_20px]">
          <div>
            <Image src="/images/site/massa.png" alt="Massa" width={220} height={140} />

            <header className="w-full py-5">
              <h2 className="font-archivo text-project-navy text-center text-[18px] leading-[22px]">
                Massa
              </h2>
            </header>
          </div>
        </article>

        <article className="bg-project-surface w-full rounded-[0px_0px_20px_20px]">
          <div>
            <Image src="/images/site/pressao.png" alt="Pressão" width={220} height={140} />

            <header className="w-full py-5">
              <h2 className="font-archivo text-project-navy text-center text-[18px] leading-[22px]">
                Pressão
              </h2>
            </header>
          </div>
        </article>

        <article className="bg-project-surface w-full rounded-[0px_0px_20px_20px]">
          <div>
            <Image
              src="/images/site/volume.png"
              alt="Volume e Massa Específica"
              width={220}
              height={140}
            />

            <header className="w-full px-2 py-[9px] md:px-10">
              <h2 className="font-archivo text-project-navy text-center text-[18px] leading-[22px]">
                Volume e Massa Específica
              </h2>
            </header>
          </div>
        </article>

        <article className="bg-project-surface w-full rounded-[0px_0px_20px_20px]">
          <div>
            <Image src="/images/site/fisio.png" alt="Físico-Química" width={220} height={140} />

            <header className="w-full py-5">
              <h2 className="font-archivo text-project-navy text-center text-[18px] leading-[22px]">
                Físico-Química
              </h2>
            </header>
          </div>
        </article>

        <article className="bg-project-surface col-span-2 w-1/2 justify-self-center rounded-[0px_0px_20px_20px] md:col-span-1 md:w-full md:justify-self-auto">
          <div>
            <Image
              src="/images/site/temperatura.png"
              alt="Temperatura e Umidade"
              width={220}
              height={140}
            />

            <header className="w-full px-10 py-[9px]">
              <h2 className="font-archivo text-project-navy text-center text-[18px] leading-[22px]">
                Temperatura e Umidade
              </h2>
            </header>
          </div>
        </article>
      </div>

      <div className="mt-10 justify-center gap-10 space-y-4 text-center md:flex md:space-y-0">
        <a href="https://wa.me/5541987482766" className="button" target="_blank">
          Solicite Cotação
        </a>

        <Link href="/calibracao" className="button">
          Ver Calibração por Instrumento
        </Link>
      </div>
    </section>
  );
}

import Link from "next/link";
import { Title } from "../Title";

export function Cta() {
  return (
    <section
      className="cta-section px-4 py-10 sm:px-6 sm:py-15 lg:px-0"
    >
      <div className="container">
        <Title
          title="Não sabe por <strong>onde começar?</strong> A Pensu Exactu <span>pode te ajudar!</span>"
          className="mx-auto max-w-[550px] text-center"
        />

        <div className="flex justify-center mt-10">
          <Link href="/contato" className="button bg-bluedark">
            Fale Conosco
          </Link>
        </div>
      </div>
    </section>
  );
}

import Link from "next/link";

export function SoliciteOrcamento() {
  return (
    <div className="rounded-[10px_10px_10px_0px] py-7.5 px-5 w-full lg:max-w-[240px] text-center max-h-[230px]"
      style={{
        backgroundColor: "#10A6F4",
        background: "linear-gradient(180deg, rgba(16, 166, 244, 1) 0%, rgba(4, 9, 16, 1) 100%)",
      }}
    >
      <h3
        className="font-archivo text-[20px] leading-6.5 font-semibold text-white mb-2.5"
      >
        Solicite Orçamento
      </h3>

      <p className="font-archivo text-[16px] leading-5 font-normal text-white mb-[30px]">
        Solicite uma cotação personalizada para seus equipamentos
      </p>

      <div className="flex justify-center">
        <Link href="/contato" className="button bg-buttonwhite ">
          Solicite Orçamento
        </Link>
      </div>
    </div>
  )
}

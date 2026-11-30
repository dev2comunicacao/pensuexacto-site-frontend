"use client";

import { Logo } from "@/components/site/Logo";
import Image from "next/image";
import { PhoneIcon } from "./icons/PhoneIcon";
import { WhatsAppIcon } from "./icons/WhatsAppIcon";

export type SiteFooterData = {
  logoUrl: string | null;
  address: string;
  neighborhood: string;
  city: string;
  postalCode: string;
  email: string;
  phones: Array<{ number: string; type: "FIXED" | "WHATSAPP" }>;
  weekdaySchedule: string;
  weekendSchedule: string;
};

function formatPhone(number: string) {
  const digits = number.replace(/\D/g, "");
  if (digits.length === 11)
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
  if (digits.length === 10)
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
  return number;
}

function phoneHref(number: string) {
  const digits = number.replace(/\D/g, "");
  return `tel:${digits.startsWith("55") ? "+" : "+55"}${digits}`;
}

export function Footer({ footerData }: { footerData: SiteFooterData }) {
  const addressLine = [footerData.neighborhood, footerData.city].filter(Boolean).join(", ");
  const postalCode = footerData.postalCode.replace(/\D/g, "");
  const formattedPostalCode = postalCode
    ? postalCode.length === 8
      ? `${postalCode.slice(0, 5)}-${postalCode.slice(5)}`
      : footerData.postalCode
    : "";
  const addressDetails = [addressLine, formattedPostalCode].filter(Boolean).join(" - ");
  const weekdayHours = footerData.weekdaySchedule.split(/\s+e\s+/i).filter(Boolean);
  const whatsappNumber = footerData.phones
    .find((phone) => phone.type === "WHATSAPP")
    ?.number.replace(/\D/g, "");
  const whatsappHref = whatsappNumber
    ? `https://wa.me/${whatsappNumber.startsWith("55") ? "" : "55"}${whatsappNumber}`
    : null;

  return (
    <footer className="bg-project-surface">
      <div className="container flex flex-col items-center justify-between gap-y-[50px] px-3 py-10 sm:px-3 lg:flex lg:flex-row lg:px-0">
        <div className="flex w-full max-w-46 justify-center lg:justify-start">
          <Logo
            logoUrl={footerData.logoUrl}
            width={184}
            height={188}
            className="h-auto w-40 object-contain sm:w-44 lg:w-46"
          />
        </div>

        <section
          aria-labelledby="footer-contact-title"
          className="font-archivo w-full lg:max-w-86.25"
        >
          <h2
            id="footer-contact-title"
            className="text-project-sky text-[15px] leading-4.5 font-normal uppercase"
          >
            Entre em contato
          </h2>

          {footerData.email && (
            <a
              href={`mailto:${footerData.email}`}
              className="text-project-black hover:text-project-sky mt-2 block text-[20px] leading-[26px] font-medium break-all transition-all"
            >
              {footerData.email}
            </a>
          )}

          {footerData.phones.length > 0 && (
            <div className="mt-5 space-y-0">
              {footerData.phones.map((phone, index) => (
                <a
                  key={`${phone.type}-${phone.number}-${index}`}
                  href={
                    phone.type === "WHATSAPP"
                      ? `https://wa.me/55${phone.number.replace(/\D/g, "")}`
                      : phoneHref(phone.number)
                  }
                  className="text-project-navy hover:text-project-sky flex items-center gap-2 text-[20px] leading-[26px] font-light transition-all"
                >
                  {phone.type === "WHATSAPP" ? (
                    <WhatsAppIcon className="text-project-whatsapp" />
                  ) : (
                    <PhoneIcon />
                  )}
                  <span>{formatPhone(phone.number)}</span>
                </a>
              ))}
            </div>
          )}

          {(footerData.address || addressDetails) && (
            <address className="mt-10 not-italic">
              {footerData.address && (
                <p className="text-project-sky text-[24px] leading-[30px] font-light">
                  {footerData.address}
                </p>
              )}
              {addressDetails && (
                <p className="text-project-navy text-[20px] leading-[26px] font-light">
                  {footerData.neighborhood && (
                    <>
                      <span className="font-medium">{footerData.neighborhood}</span>
                      {footerData.city || formattedPostalCode ? ", " : ""}
                    </>
                  )}
                  {footerData.city}
                  {footerData.city && formattedPostalCode ? " - " : ""}
                  {formattedPostalCode}
                </p>
              )}
            </address>
          )}
        </section>

        <section aria-labelledby="footer-hours-title" className="font-archivo w-full lg:max-w-65.5">
          <h2
            id="footer-hours-title"
            className="text-project-sky text-[15px] leading-[18px] font-normal uppercase"
          >
            Nossos horários
          </h2>

          {footerData.weekdaySchedule && (
            <div className="mt-2">
              <h3 className="text-project-black text-[20px] leading-[26px] font-medium">
                Segunda a Sexta
              </h3>
              {weekdayHours.map((hours) => (
                <p key={hours} className="text-project-navy text-[20px] leading-[26px] font-light">
                  {hours.trim()}
                </p>
              ))}
            </div>
          )}

          {footerData.weekendSchedule && (
            <div className="mt-4">
              <h3 className="text-project-black text-[20px] leading-[26px] font-medium">
                Sábado, Domingo e Feriados
              </h3>
              <p className="text-project-navy text-[20px] leading-[26px] font-light">
                {footerData.weekendSchedule}
              </p>
            </div>
          )}

          <nav
            aria-label="Links institucionais"
            className="font-archivo text-project-sky mt-8 flex flex-wrap gap-x-8 gap-y-2 text-[15px] leading-[18px] font-normal uppercase"
          >
            <a href="#cookies" className="hover:underline">
              Cookies
            </a>
            <a href="/privacidade" className="hover:underline">
              Privacidade
            </a>
          </nav>
        </section>

        <div className="flex w-full max-w-27.5 justify-center lg:justify-end">
          <Image
            src="/images/site/selo-calibracao.png"
            alt="Selo de acreditação do Inmetro para laboratórios de calibração"
            width={110}
            height={183}
            loading="lazy"
          />
        </div>
      </div>

      <div className="bg-project-steel py-4">
        <div className="font-archivo container flex flex-col justify-center gap-2 text-center text-[14px] leading-5 text-white md:flex-row md:justify-between md:text-left">
          <p>©2026 Pensu Exactu - Todos os direitos reservados.</p>
          <p>
            Desenvolvido por{" "}
            <a
              href="https://dev2.com.br/"
              target="_blank"
              rel="noreferrer"
              className="hover:underline"
            >
              Dev2 Comunicação Integrada
            </a>
          </p>
        </div>
      </div>

      {whatsappHref && (
        <a
          href={whatsappHref}
          target="_blank"
          rel="noreferrer"
          aria-label="Converse conosco pelo WhatsApp"
          className="fixed right-4 bottom-4 z-50 flex size-12 items-center justify-center rounded-full bg-[#25D366] shadow-[0px_3px_6px_#00000029] transition-transform hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#25D366] md:right-5 md:bottom-5 md:size-[60px]"
        >
          <WhatsAppIcon className="size-6 text-white md:size-8" />
        </a>
      )}
    </footer>
  );
}

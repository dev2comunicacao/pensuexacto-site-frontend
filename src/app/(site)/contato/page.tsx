import type { Metadata } from "next";
import { Breadcrumb } from "@/components/site/Breadcrumb";
import { Footer, type SiteFooterData } from "@/components/site/Footer";
import { Header, type SiteHeaderData } from "@/components/site/Header";
import { PhoneIcon } from "@/components/site/icons/PhoneIcon";
import { WhatsAppIcon } from "@/components/site/icons/WhatsAppIcon";
import { Mapa } from "@/components/site/Mapa";
import { Title } from "@/components/site/Title";
import { loadPublicServer } from "@/lib/load-public-server";

export const instant = false;

type PublicPageMetadata = { title: string; subtitle: string | null };
type SiteData = { header: SiteHeaderData; footer: SiteFooterData; page: PublicPageMetadata | null };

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
  page: null,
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

export const metadata: Metadata = {
  title: "Contato",
  description:
    "Fale com a Pensu Exacto para solicitar informações, suporte ou orçamento de serviços de metrologia.",
};

export default async function ContatoPage() {
  const [header, footer, page] = await Promise.all([
    loadPublicServer<SiteHeaderData>("/site-settings/public/header", defaultSiteData.header),
    loadPublicServer<SiteFooterData>("/site-settings/public/footer", defaultSiteData.footer),
    loadPublicServer<PublicPageMetadata | null>("/pages/public/contato", null),
  ]);
  const siteData: SiteData = { header, footer, page };

  const footerData = siteData.footer;
  const addressDetails = [footerData.neighborhood, footerData.city].filter(Boolean).join(", ");
  const postalDigits = footerData.postalCode.replace(/\D/g, "");
  const formattedPostalCode =
    postalDigits.length === 8
      ? `${postalDigits.slice(0, 5)}-${postalDigits.slice(5)}`
      : footerData.postalCode;

  return (
    <>
      <Header headerData={siteData.header} />

      <main>
        <Breadcrumb items={[{ label: "Contato" }]} />

        <div className="container mt-10 px-3 lg:px-0">
          <Title
            tag={siteData.page?.title ?? "CONTATO"}
            title={
              siteData.page?.subtitle
                ? siteData.page.subtitle
                : "Se tiver <strong>qualquer dúvida,</strong> entre em <span>contato conosco</span>"
            }
            className="mx-auto mb-10 max-w-[614px] text-center"
          />

          <div className="flex flex-col justify-between gap-8 md:flex-row md:gap-0">
            <section
              aria-labelledby="contact-location-title"
              className="font-archivo w-full lg:max-w-86.25"
            >
              <h2
                id="contact-location-title"
                className="text-project-sky text-[15px] leading-4.5 font-normal uppercase"
              >
                Localização
              </h2>
              {footerData.address && (
                <p className="text-project-black mt-2 text-[20px] leading-[26px] font-medium">
                  {footerData.address}
                </p>
              )}
              {(addressDetails || formattedPostalCode) && (
                <p className="text-project-navy mt-5 text-[20px] leading-[26px] font-light">
                  {[addressDetails, formattedPostalCode].filter(Boolean).join(" ")}
                </p>
              )}
            </section>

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
            </section>

            <section
              aria-labelledby="footer-hours-title"
              className="font-archivo w-full lg:max-w-65.5"
            >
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
                  <p className="text-project-navy text-[20px] leading-[26px] font-light">
                    {footerData.weekdaySchedule}
                  </p>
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
            </section>
          </div>
        </div>

        <div className="mt-15">
          <Mapa />
        </div>
      </main>

      <Footer footerData={siteData.footer} />
    </>
  );
}

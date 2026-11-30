import { Footer, type SiteFooterData } from "./Footer";
import { Header, type SiteHeaderData } from "./Header";
import { Banner, type PublicBanner } from "./home/Banner";
import { Calibracao } from "./home/Calibracao";
import { Certificacoes } from "./home/Certificacoes";
import { Cta } from "./home/Cta";
import type { PublicTestimonial } from "./home/Depoimentos";
import { Depoimentos } from "./home/Depoimentos";
import type { PublicPartner } from "./home/Parceiros";
import { Parceiros } from "./home/Parceiros";
import { PorqueEscolher } from "./home/PorqueEscolher";
import { Solucoes } from "./home/Solucoes";
import { Mapa } from "./Mapa";

type SiteData = {
  header: SiteHeaderData;
  footer: SiteFooterData;
  banners: PublicBanner[];
  partners: PublicPartner[];
  testimonials: PublicTestimonial[];
};

export function PublicSite({ siteData }: { siteData: SiteData }) {
  return (
    <>
      <Header headerData={siteData.header} />

      <main>
        <Banner banners={siteData.banners} />
        <Calibracao />
        <Solucoes />
        <PorqueEscolher />
        <Parceiros partners={siteData.partners} />
        <Certificacoes />
        <Depoimentos testimonials={siteData.testimonials} />

        <div
          className="bg-project-border bg-cover bg-center"
          style={{ backgroundImage: "url('/images/site/bg-listra.png')" }}
        >
          <Cta />
        </div>

        <Mapa />
      </main>

      <Footer footerData={siteData.footer} />
    </>
  );
}

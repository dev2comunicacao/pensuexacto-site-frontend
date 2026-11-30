import { PublicSite } from "@/components/site/PublicSite";
import type { Metadata } from "next";
import { loadPublicCollectionServer, loadPublicServer } from "@/lib/load-public-server";
import type { SiteHeaderData } from "@/components/site/Header";
import type { SiteFooterData } from "@/components/site/Footer";
import type { PublicBanner } from "@/components/site/home/Banner";
import type { PublicPartner } from "@/components/site/home/Parceiros";
import type { PublicTestimonial } from "@/components/site/home/Depoimentos";

export const instant = false;

export const metadata: Metadata = {
  title: "Serviços de calibração e metrologia",
  description:
    "Calibração de instrumentos, manutenção e soluções em metrologia com qualidade e confiança.",
};

const defaults = {
  header: { logoUrl: null, menuItems: [] } as SiteHeaderData,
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
  } as SiteFooterData,
};

export default async function Home() {
  const [header, footer, banners, partners, testimonials] = await Promise.all([
    loadPublicServer<SiteHeaderData>("/site-settings/public/header", defaults.header),
    loadPublicServer<SiteFooterData>("/site-settings/public/footer", defaults.footer),
    loadPublicCollectionServer<PublicBanner>("/banners/public"),
    loadPublicCollectionServer<PublicPartner>("/partners/public"),
    loadPublicCollectionServer<PublicTestimonial>("/testimonials/public"),
  ]);
  return <PublicSite siteData={{ header, footer, banners, partners, testimonials }} />;
}

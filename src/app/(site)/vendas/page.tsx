import type { Metadata } from "next";
import type { SiteFooterData } from "@/components/site/Footer";
import type { SiteHeaderData } from "@/components/site/Header";
import type { PublicPartner } from "@/components/site/home/Parceiros";
import { loadPublicCollectionServer, loadPublicServer } from "@/lib/load-public-server";
import SalesClient from "./sales-client";

export const instant = false;

type PublicPageMetadata = {
  id: string;
  title: string;
  subtitle: string | null;
  content: string | null;
  image: string | null;
};
type PublicSaleCategory = { id: string; name: string; imageUrl: string | null; sortOrder: number };
type PublicSale = {
  id: string;
  title: string;
  imageUrl: string;
  updatedAt: string;
  sortOrder: number;
  category: { id: string; name: string };
};

const defaultHeader: SiteHeaderData = { logoUrl: null, menuItems: [] };
const defaultFooter: SiteFooterData = {
  logoUrl: null,
  address: "",
  neighborhood: "",
  city: "",
  postalCode: "",
  email: "",
  phones: [],
  weekdaySchedule: "",
  weekendSchedule: "",
};

async function getPageMetadata() {
  return loadPublicServer<PublicPageMetadata | null>("/pages/public/vendas", null);
}

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPageMetadata();
  return {
    title: page?.title ?? "Equipamentos e vendas",
    description:
      page?.subtitle ??
      "Conheça os equipamentos e soluções disponíveis para atender às necessidades do seu laboratório.",
  };
}

export default async function VendasPage() {
  const [header, footer, page, partners, saleCategories, sales] = await Promise.all([
    loadPublicServer<SiteHeaderData>("/site-settings/public/header", defaultHeader),
    loadPublicServer<SiteFooterData>("/site-settings/public/footer", defaultFooter),
    getPageMetadata(),
    loadPublicCollectionServer<PublicPartner>("/partners/public"),
    loadPublicCollectionServer<PublicSaleCategory>("/sale-categories/public"),
    loadPublicCollectionServer<PublicSale>("/sales/public"),
  ]);
  return (
    <SalesClient
      initialData={{
        siteData: { header, footer, page, partners: Array.isArray(partners) ? partners : [] },
        saleCategories: Array.isArray(saleCategories)
          ? saleCategories.toSorted((a, b) => a.sortOrder - b.sortOrder)
          : [],
        sales: Array.isArray(sales) ? sales : [],
      }}
    />
  );
}

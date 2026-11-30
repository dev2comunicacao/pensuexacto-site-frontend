import type { Metadata } from "next";
import type { SiteFooterData } from "@/components/site/Footer";
import type { SiteHeaderData } from "@/components/site/Header";
import { loadPublicCollectionServer, loadPublicServer } from "@/lib/load-public-server";
import BlogClient from "./blog-client";

export const instant = false;

type PublicPageMetadata = {
  id: string;
  title: string;
  subtitle: string | null;
  content: string | null;
  image: string | null;
};
type PublicBlogPost = {
  id: string;
  title: string;
  slug: string;
  subtitle: string;
  content: string;
  imageUrl: string;
  createdAt: string;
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
  return loadPublicServer<PublicPageMetadata | null>("/pages/public/blog", null);
}

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPageMetadata();
  return {
    title: page?.title ?? "Blog",
    description:
      page?.subtitle ??
      "Novidades, conteúdos e informações sobre metrologia, calibração e os serviços da Pensu Exacto.",
  };
}

export default async function BlogPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const [{ page: requestedPage }, header, footer, page, posts] = await Promise.all([
    searchParams,
    loadPublicServer<SiteHeaderData>("/site-settings/public/header", defaultHeader),
    loadPublicServer<SiteFooterData>("/site-settings/public/footer", defaultFooter),
    getPageMetadata(),
    loadPublicCollectionServer<PublicBlogPost>("/blog-posts/public"),
  ]);
  const validPosts = Array.isArray(posts) ? posts : [];
  const parsedPage = Number(requestedPage);
  const pageCount = Math.max(1, Math.ceil(validPosts.length / 6));
  const initialPage =
    Number.isInteger(parsedPage) && parsedPage > 0 ? Math.min(parsedPage, pageCount) : 1;
  return (
    <BlogClient
      initialPage={initialPage}
      initialData={{ header, footer, page, posts: validPosts }}
    />
  );
}

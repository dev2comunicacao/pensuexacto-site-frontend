import { Breadcrumb } from "@/components/site/Breadcrumb";
import { Footer, type SiteFooterData } from "@/components/site/Footer";
import { Header, type SiteHeaderData } from "@/components/site/Header";
import { ApiError, apiRequest } from "@/lib/api.server";
import { publicImageUrl } from "@/lib/public-image-url";
import { cn } from "@/utils";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { Suspense } from "react";

export const instant = false;

type PublicPost = {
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

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  try {
    const post = await apiRequest<PublicPost>(`/blog-posts/public/${encodeURIComponent(slug)}`, {
      next: { revalidate: 60 },
    });
    return {
      title: post.title,
      description:
        post.subtitle ||
        post.content
          .replace(/<[^>]*>/g, " ")
          .replace(/\s+/g, " ")
          .trim()
          .slice(0, 160),
      openGraph: {
        title: post.title,
        description: post.subtitle,
        images: [
          publicImageUrl(
            post.imageUrl,
            `/api/public/blog/${encodeURIComponent(post.slug)}/image`,
          ) ?? "/images/logo.png",
        ],
      },
    };
  } catch {
    return { title: "Publicação do blog", description: "Artigos e novidades da Pensu Exacto." };
  }
}

async function PublicBlogArticle({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  let headerData: SiteHeaderData;
  let footerData: SiteFooterData;
  let post: PublicPost;
  let allPosts: PublicPost[];
  try {
    [headerData, footerData, post, allPosts] = await Promise.all([
      apiRequest<SiteHeaderData>("/site-settings/public/header", {
        next: { revalidate: 60 },
      }).catch(() => defaultHeader),
      apiRequest<SiteFooterData>("/site-settings/public/footer", {
        next: { revalidate: 60 },
      }).catch(() => defaultFooter),
      apiRequest<PublicPost>(`/blog-posts/public/${encodeURIComponent(slug)}`, {
        next: { revalidate: 60 },
      }),
      apiRequest<PublicPost[]>("/blog-posts/public?page=1&limit=100", {
        next: { revalidate: 60 },
      }).catch(() => []),
    ]);
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) notFound();
    throw error;
  }
  const imageSrc =
    publicImageUrl(post.imageUrl, `/api/public/blog/${encodeURIComponent(post.slug)}/image`) ??
    "/images/logo.png";
  const relatedPosts = allPosts.filter((relatedPost) => relatedPost.slug !== post.slug).slice(0, 2);

  return (
    <>
      <Header headerData={headerData} />

      <main>
        <Breadcrumb items={[{ label: "Blog" }]} />

        <div className="container mt-10 px-3 lg:px-0">
          <Link href="/blog" className="font-archivo text-project-navy text-[16px] leading-[20px]">
            {"<"} voltar
          </Link>

          <article className="mx-auto w-full max-w-240">
            <header className={cn("section-title mx-auto w-full max-w-[720px] text-center")}>
              <span className="tag">BLOG</span>
              <h2 className="font-semibold!" dangerouslySetInnerHTML={{ __html: post.title }} />
              <p className="font-medium!">{post.subtitle}</p>
            </header>

            <Image
              src={imageSrc}
              alt={post.title}
              width={1200}
              height={675}
              unoptimized
              className="mt-8 max-h-[520px] w-full rounded-2xl object-cover"
              priority
            />
            <div
              className="page-content mt-10"
              dangerouslySetInnerHTML={{ __html: post.content }}
            />
          </article>

          <Link href="/blog" className="font-archivo text-project-navy text-[16px] leading-[20px]">
            {"<"} voltar
          </Link>

          <div className="border-project-sky mt-5 border-t">
            <div className={cn("section-title mx-auto mt-15 w-full max-w-180 text-center")}>
              <h2 className="font-semibold!">
                Conteúdos <span className="font-normal!">Relacionados</span>
              </h2>
            </div>

            <div className="related-posts mt-8 mb-15 grid grid-cols-1 gap-5 md:grid-cols-2">
              {relatedPosts.map((relatedPost) => {
                const excerpt = relatedPost.content
                  .replace(/<[^>]*>/g, " ")
                  .replace(/&nbsp;/g, " ")
                  .replace(/&amp;/g, "&")
                  .replace(/\s+/g, " ")
                  .trim();
                const shortExcerpt =
                  excerpt.length > 120 ? `${excerpt.slice(0, 120).trimEnd()}…` : excerpt;

                return (
                  <article key={relatedPost.id} className="bg-[#ECF0F4] p-6 sm:p-10">
                    <h2 className="font-archivo mb-[10px] text-[28px] leading-[34px] font-semibold text-[#1F2D3D] sm:text-[32px] sm:leading-9">
                      {relatedPost.title}
                    </h2>
                    <p className="font-archivo mb-5 text-[18px] leading-[24px] font-medium text-[#202020] sm:text-[20px] sm:leading-[26px]">
                      {relatedPost.subtitle}
                    </p>
                    <p className="font-archivo mb-[17px] text-[16px] leading-5 text-[#1F2D3D] sm:text-[18px] sm:leading-[22px]">
                      {shortExcerpt}
                    </p>
                    <Link
                      href={`/blog/${encodeURIComponent(relatedPost.slug)}`}
                      className="font-archivo text-project-sky inline-flex items-center gap-[10px] text-[16px] leading-5 sm:text-[18px] sm:leading-[22px]"
                    >
                      Saiba mais
                      <svg
                        aria-hidden="true"
                        xmlns="http://www.w3.org/2000/svg"
                        width="20"
                        height="16"
                        viewBox="0 0 20 16"
                      >
                        <path
                          d="M12,4,10.59,5.41,16.17,11H0v2H16.17l-5.58,5.59L12,20l8-8Z"
                          transform="translate(0 -4)"
                          fill="#10a6f4"
                        />
                      </svg>
                    </Link>
                  </article>
                );
              })}
            </div>
          </div>
        </div>
      </main>

      <Footer footerData={footerData} />
    </>
  );
}

export default function Page({ params }: { params: Promise<{ slug: string }> }) {
  return (
    <Suspense
      fallback={
        <main className="min-h-dvh px-5 py-16 text-center text-sm text-gray-500">
          Carregando publicação…
        </main>
      }
    >
      <PublicBlogArticle params={params} />
    </Suspense>
  );
}

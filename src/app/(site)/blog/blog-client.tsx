"use client";

import FullPageLoader from "@/components/common/full-page-loader";
import { Breadcrumb } from "@/components/site/Breadcrumb";
import { Footer, type SiteFooterData } from "@/components/site/Footer";
import { Header, type SiteHeaderData } from "@/components/site/Header";
import { Cta } from "@/components/site/home/Cta";
import { Pagination } from "@/components/site/Pagination";
import { Title } from "@/components/site/Title";
import { startNavigationLoader } from "@/lib/navigation-loader";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";

const POSTS_PER_PAGE = 6;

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
type SiteData = {
  header: SiteHeaderData;
  footer: SiteFooterData;
  page: PublicPageMetadata | null;
  posts: PublicBlogPost[];
};

export default function BlogClient({
  initialData,
  initialPage = 1,
}: {
  initialData: SiteData;
  initialPage?: number;
}) {
  const pathname = usePathname();
  const [siteData] = useState(initialData);
  const [currentPage, setCurrentPage] = useState(initialPage);
  const [pageLoading, setPageLoading] = useState(false);
  const pageLoaderTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const pageCount = Math.ceil(siteData.posts.length / POSTS_PER_PAGE);
  const pageFromUrl = useCallback(() => {
    const value = Number(new URLSearchParams(window.location.search).get("page"));
    const requestedPage = Number.isInteger(value) && value > 0 ? value : 1;
    return Math.min(requestedPage, Math.max(pageCount, 1));
  }, [pageCount]);
  function changePage(page: number) {
    const nextPage = Math.min(Math.max(1, page), Math.max(pageCount, 1));
    setPageLoading(true);
    if (pageLoaderTimer.current) clearTimeout(pageLoaderTimer.current);
    pageLoaderTimer.current = setTimeout(() => {
      setPageLoading(false);
      pageLoaderTimer.current = null;
    }, 350);
    setCurrentPage(nextPage);
    const search = new URLSearchParams(window.location.search);
    if (nextPage === 1) search.delete("page");
    else search.set("page", String(nextPage));
    const query = search.toString();
    window.history.pushState({}, "", query ? `${pathname}?${query}` : pathname);
  }

  useEffect(() => {
    const syncPageWithUrl = () => setCurrentPage(pageFromUrl());
    syncPageWithUrl();
    window.addEventListener("popstate", syncPageWithUrl);
    return () => window.removeEventListener("popstate", syncPageWithUrl);
  }, [pageCount, pageFromUrl]);

  useEffect(
    () => () => {
      if (pageLoaderTimer.current) clearTimeout(pageLoaderTimer.current);
    },
    [],
  );

  const visiblePosts = siteData.posts.slice(
    (currentPage - 1) * POSTS_PER_PAGE,
    currentPage * POSTS_PER_PAGE,
  );

  return (
    <>
      {pageLoading && <FullPageLoader />}
      <Header headerData={siteData.header} />

      <main>
        <Breadcrumb items={[{ label: "Blog" }]} />

        <div className="container mt-10 px-3 lg:px-0">
          <Title
            tag={siteData.page?.title ?? "BLOG"}
            title={
              siteData.page?.subtitle ??
              "Mantenha-se <strong>atualizado</strong> sobre tudo o que <span>acontece por aqui</span>"
            }
            className="mx-auto mb-10 max-w-[614px] text-center"
          />

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:gap-5">
            {visiblePosts.map((post) => {
              const excerpt = post.content
                .replace(/<[^>]*>/g, " ")
                .replace(/&nbsp;/g, " ")
                .replace(/&amp;/g, "&")
                .replace(/\s+/g, " ")
                .trim();
              const shortExcerpt =
                excerpt.length > 120 ? `${excerpt.slice(0, 120).trimEnd()}…` : excerpt;

              return (
                <article key={post.id} className="bg-[#ECF0F4] p-6 sm:p-10">
                  <h2 className="font-archivo mb-[10px] text-[28px] leading-[34px] font-semibold text-[#1F2D3D] sm:text-[32px] sm:leading-9">
                    {post.title}
                  </h2>
                  <p className="font-archivo mb-5 text-[18px] leading-[24px] font-medium text-[#202020] sm:text-[20px] sm:leading-[26px]">
                    {post.subtitle}
                  </p>
                  <p className="font-archivo mb-[17px] text-[16px] leading-5 text-[#1F2D3D] sm:text-[18px] sm:leading-[22px]">
                    {shortExcerpt}
                  </p>
                  <Link
                    href={`/blog/${encodeURIComponent(post.slug)}`}
                    onClick={startNavigationLoader}
                    className="font-archivo text-project-sky inline-flex items-center gap-2 gap-[10px] text-[16px] leading-5 sm:text-[18px] sm:leading-[22px]"
                  >
                    Saiba mais
                    <div>
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="20"
                        height="16"
                        viewBox="0 0 20 16"
                      >
                        <path
                          id="Caminho_1536"
                          data-name="Caminho 1536"
                          d="M12,4,10.59,5.41,16.17,11H0v2H16.17l-5.58,5.59L12,20l8-8Z"
                          transform="translate(0 -4)"
                          fill="#10a6f4"
                        />
                      </svg>
                    </div>
                  </Link>
                </article>
              );
            })}
            {siteData.posts.length === 0 && (
              <p className="font-archivo col-span-full py-8 text-center text-[#1F2D3D]">
                Nenhuma publicação encontrada.
              </p>
            )}
          </div>
          <Pagination currentPage={currentPage} pageCount={pageCount} onPageChange={changePage} />
        </div>

        <div className="border-project-border mt-15 border-t">
          <Cta />
        </div>
      </main>

      <Footer footerData={siteData.footer} />
    </>
  );
}

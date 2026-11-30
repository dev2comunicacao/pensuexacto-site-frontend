import type { Metadata } from "next";
import { Breadcrumb } from "@/components/site/Breadcrumb";
import { Footer, type SiteFooterData } from "@/components/site/Footer";
import { Header, type SiteHeaderData } from "@/components/site/Header";
import { Title } from "@/components/site/Title";
import { loadPublicCollectionServer, loadPublicServer } from "@/lib/load-public-server";

export const instant = false;

type PublicCategory = { id: string; name: string; sortOrder: number };
type PublicDocumentation = {
  id: string;
  title: string;
  category: { id: string; name: string; slug: string };
  link: string | null;
  file: { name: string; downloadUrl: string } | null;
  sortOrder: number;
};
type PublicPageMetadata = { title: string; subtitle: string | null };
type SiteData = {
  header: SiteHeaderData;
  footer: SiteFooterData;
  categories: PublicCategory[];
  documents: PublicDocumentation[];
  page: PublicPageMetadata | null;
};

function splitColumns<T>(items: T[], distributeByRow = false) {
  if (distributeByRow) {
    const columns: T[][] = [[], [], []];
    items.forEach((item, index) => columns[index % 3].push(item));
    return columns;
  }
  const columns: T[][] = [[], [], []];
  const baseSize = Math.floor(items.length / 3);
  const remainder = items.length % 3;
  let offset = 0;

  columns.forEach((column, index) => {
    const columnSize = baseSize + (index < remainder ? 1 : 0);
    column.push(...items.slice(offset, offset + columnSize));
    offset += columnSize;
  });

  return columns;
}

function getDocumentHref(item: PublicDocumentation) {
  if (item.file) return `/api/public/documentation/documents/${encodeURIComponent(item.id)}/file`;
  return item.link ?? undefined;
}

function DocumentationItem({
  item,
  certificate,
}: {
  item: PublicDocumentation;
  certificate: boolean;
}) {
  const href = getDocumentHref(item);
  const title = item.title.trim();
  const separator = title.indexOf(" - ");
  const code = certificate && separator >= 0 ? title.slice(0, separator) : title;
  const description = certificate && separator >= 0 ? title.slice(separator + 3) : "";
  const content = certificate ? (
    <>
      <span className="text-[#5AA6F4]">{code}</span>
      {description && <span className="text-[#202020]"> - {description}</span>}
    </>
  ) : (
    title
  );

  return (
    <li className="break-inside-avoid">
      {href ? (
        <a
          href={href}
          target="_blank"
          rel="noreferrer"
          className={
            certificate
              ? "font-archivo text-[20px] leading-[26px] font-light text-[#202020] hover:underline"
              : "font-archivo text-[20px] leading-[26px] font-medium text-[#5AA6F4] hover:underline"
          }
        >
          {content}
        </a>
      ) : (
        <span
          className={
            certificate
              ? "font-archivo text-[20px] leading-[26px] font-light text-[#202020]"
              : "font-archivo text-[20px] leading-[26px] font-medium text-[#5AA6F4]"
          }
        >
          {content}
        </span>
      )}
    </li>
  );
}

export const metadata: Metadata = {
  title: "Documentação e certificados",
  description:
    "Consulte certificados, escopo de acreditação e documentação técnica da Pensu Exacto.",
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
  categories: [] as PublicCategory[],
  documents: [] as PublicDocumentation[],
};

export default async function DocumentacaoPage() {
  const [header, footer, categories, documents, page] = await Promise.all([
    loadPublicServer<SiteHeaderData>("/site-settings/public/header", defaults.header),
    loadPublicServer<SiteFooterData>("/site-settings/public/footer", defaults.footer),
    loadPublicCollectionServer<PublicCategory>(
      "/documentation-categories/public",
      defaults.categories,
    ),
    loadPublicCollectionServer<PublicDocumentation>("/documentations/public", defaults.documents),
    loadPublicServer<PublicPageMetadata | null>("/pages/public/documentacao", null),
  ]);
  const siteData: SiteData = {
    header,
    footer,
    categories: Array.isArray(categories) ? categories : [],
    documents: Array.isArray(documents) ? documents : [],
    page,
  };

  return (
    <>
      <Header headerData={siteData.header} />

      <main>
        <Breadcrumb items={[{ label: "Documentação" }]} />

        <div className="container mt-10 px-3 lg:px-0">
          <Title
            tag={siteData.page?.title ?? "DOCUMENTAÇÃO"}
            title={
              siteData.page?.subtitle
                ? siteData.page.subtitle
                : "Calibração com garantia de <strong>conformidade</strong> e <span>precisão</span>"
            }
            className="mx-auto mb-10 max-w-[614px] text-center"
          />

          <div className="space-y-[60px] pb-15">
            {siteData.categories.map((category) => {
              const categoryDocuments = siteData.documents
                .filter((document) => document.category.id === category.id)
                .sort((a, b) => a.sortOrder - b.sortOrder);
              const scopeCategory =
                category.name.trim().toLocaleLowerCase() === "documentação escopo";
              const certificate = !scopeCategory;
              const columns = splitColumns(categoryDocuments, scopeCategory);

              return (
                <section key={category.id}>
                  <h2 className="font-archivo border-project-navy text-project-navy border-b pb-2 text-[32px] leading-9 font-semibold">
                    {category.name}
                  </h2>
                  <div className="mt-4 grid grid-cols-1 gap-x-[30px] gap-y-3 sm:grid-cols-2 lg:grid-cols-3">
                    {columns.map((column, index) => (
                      <ul key={`${category.id}-column-${index}`} className="space-y-1.5">
                        {column.map((document) => (
                          <DocumentationItem
                            key={document.id}
                            item={document}
                            certificate={certificate}
                          />
                        ))}
                      </ul>
                    ))}
                  </div>
                </section>
              );
            })}
          </div>
        </div>
      </main>

      <Footer footerData={siteData.footer} />
    </>
  );
}

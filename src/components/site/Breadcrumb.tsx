import Link from "next/link";

export type BreadcrumbEntry = {
  label: string;
  href?: string;
};

type BreadcrumbProps = {
  items?: BreadcrumbEntry[];
};

export function Breadcrumb({ items = [] }: BreadcrumbProps) {
  return (
    <div className="bg-project-steel py-2.5 px-3">
      <div className="container">
        <nav aria-label="Navegação estrutural">
          <ol className="font-archivo flex flex-wrap items-center gap-x-2 text-white text-[15px] leading-[18px]">
            <li className="flex items-center gap-2">
              <Link href="/" className="hover:underline">Home</Link>
              {items.length > 0 && <span aria-hidden="true">&gt;</span>}
            </li>
            {items.map((item, index) => {
              const isCurrent = index === items.length - 1;
              return (
                <li key={`${item.href ?? "current"}-${item.label}`} className="flex items-center gap-2">
                  {item.href && !isCurrent ? (
                    <Link href={item.href} className="hover:underline">{item.label}</Link>
                  ) : (
                    <span aria-current={isCurrent ? "page" : undefined}>{item.label}</span>
                  )}
                  {!isCurrent && <span aria-hidden="true">&gt;</span>}
                </li>
              );
            })}
          </ol>
        </nav>
      </div>
    </div>
  );
}

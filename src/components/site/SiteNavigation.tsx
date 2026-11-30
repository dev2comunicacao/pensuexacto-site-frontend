'use client';

import { ChevronDownIcon } from '@/icons';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

export type SiteMenuItem = {
  title: string;
  link: string;
  newTab?: boolean;
  children?: SiteMenuItem[];
};

function isExternalLink(link: string) {
  return /^(https?:\/\/|mailto:|tel:)/i.test(link);
}

function MenuEntry({ item, pathname, depth = 0 }: { item: SiteMenuItem; pathname: string; depth?: number }) {
  const children = item.children ?? [];
  const active = !isExternalLink(item.link) && (
    pathname === item.link || (item.link !== '/' && pathname.startsWith(`${item.link}/`))
  );
  const itemClass = depth > 0
    ? `inline-flex min-h-8 w-full items-center justify-between gap-2 whitespace-nowrap px-4 py-1.5 font-archivo text-[16px] leading-[20px] font-normal transition-colors ${active ? 'bg-project-steel text-project-white' : 'bg-project-surface text-project-navy hover:bg-project-steel hover:text-project-white focus-visible:bg-project-steel focus-visible:text-project-white'}`
    : `inline-flex min-h-10 items-center gap-1.5 rounded-[5px_5px_5px_0px] p-[10px] font-archivo text-[18px] leading-[22px] font-normal transition-colors duration-200 ease-in-out ${active ? 'bg-project-sky text-project-white hover:bg-project-sky' : 'text-project-navy hover:bg-project-steel hover:text-project-white focus-visible:bg-project-steel focus-visible:text-project-white group-hover:bg-project-steel group-hover:text-project-white'}`;
  const linkProps = {
    className: itemClass,
    target: item.newTab ? '_blank' as const : undefined,
    rel: item.newTab ? 'noopener noreferrer' : undefined,
    'aria-current': active ? 'page' as const : undefined,
  };

  return (
    <li className={`group relative ${depth > 0 ? 'border-b border-white last:border-b-0' : ''}`}>
      {isExternalLink(item.link) ? (
        <a href={item.link} {...linkProps}>
          {item.title}
          {children.length > 0 && <ChevronDownIcon aria-hidden="true" className="size-4" />}
        </a>
      ) : (
        <Link href={item.link} {...linkProps}>
          {item.title}
          {children.length > 0 && <ChevronDownIcon aria-hidden="true" className="size-4" />}
        </Link>
      )}
      {children.length > 0 && (
        <ul className={`invisible absolute z-30 p-0 opacity-0 shadow-lg transition duration-150 group-hover:visible group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:visible group-focus-within:translate-y-0 group-focus-within:opacity-100 ${depth === 0 ? 'top-full left-0 w-[220px] translate-y-1 border border-project-border bg-project-surface' : 'top-0 left-full w-[220px] translate-x-1 border border-project-border bg-project-surface'}`}>
          {children.map((child, index) => (
            <MenuEntry key={`${child.link}-${index}`} item={child} pathname={pathname} depth={depth + 1} />
          ))}
        </ul>
      )}
    </li>
  );
}

export function SiteNavigation({ items }: { items: SiteMenuItem[] }) {
  const pathname = usePathname();

  return (
    <ul className="flex flex-wrap items-center justify-end gap-[10px]">
      {items.map((item, index) => (
        <MenuEntry key={`${item.link}-${index}`} item={item} pathname={pathname} />
      ))}
    </ul>
  );
}

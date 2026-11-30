'use client';

import { ChevronDownIcon } from '@/icons';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import type { SiteMenuItem } from './SiteNavigation';

function isExternalLink(link: string) {
  return /^(https?:\/\/|mailto:|tel:)/i.test(link);
}

function MobileMenuEntry({ item, onNavigate }: { item: SiteMenuItem; onNavigate: () => void }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const children = item.children ?? [];
  const active = !isExternalLink(item.link) && pathname === item.link;
  const linkClass = `flex min-h-11 flex-1 items-center py-2 font-archivo text-[16px] leading-[20px] font-normal ${active ? 'text-project-blue' : 'text-project-navy'}`;

  return (
    <li className="border-b border-project-border last:border-b-0">
      <div className="flex items-center gap-2">
        {isExternalLink(item.link) ? (
          <a
            href={item.link}
            className={linkClass}
            target={item.newTab ? '_blank' : undefined}
            rel={item.newTab ? 'noopener noreferrer' : undefined}
            onClick={onNavigate}
          >
            {item.title}
          </a>
        ) : (
          <Link
            href={item.link}
            className={linkClass}
            aria-current={active ? 'page' : undefined}
            target={item.newTab ? '_blank' : undefined}
            rel={item.newTab ? 'noopener noreferrer' : undefined}
            onClick={onNavigate}
          >
            {item.title}
          </Link>
        )}
        {children.length > 0 && (
          <button
            type="button"
            aria-label={`${open ? 'Recolher' : 'Abrir'} submenu de ${item.title}`}
            aria-expanded={open}
            onClick={() => setOpen((value) => !value)}
            className="grid size-10 shrink-0 place-items-center rounded-md text-project-navy hover:bg-project-surface"
          >
            <ChevronDownIcon className={`size-4 transition-transform duration-200 ${open ? 'rotate-180' : ''}`} />
          </button>
        )}
      </div>
      {children.length > 0 && open && (
        <ul className="mb-2 ms-3 border-s border-project-border ps-3">
          {children.map((child, index) => (
            <MobileMenuEntry key={`${child.link}-${index}`} item={child} onNavigate={onNavigate} />
          ))}
        </ul>
      )}
    </li>
  );
}

export function MobileSiteNavigation({ items, onNavigate }: { items: SiteMenuItem[]; onNavigate: () => void }) {
  return (
    <ul>
      {items.map((item, index) => (
        <MobileMenuEntry key={`${item.link}-${index}`} item={item} onNavigate={onNavigate} />
      ))}
    </ul>
  );
}

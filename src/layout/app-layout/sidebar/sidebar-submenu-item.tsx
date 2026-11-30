"use client";

import { Link } from "@/i18n/navigation";
import { usePathname } from "@/i18n/navigation";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { ChevronDownIcon } from "@/icons";
import { cn } from "@/utils";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { SubItem } from "./types";
import { findBestMatchingSubmenuPath, isPathWithinRoute } from "./route-matching";

interface SidebarSubmenuItemProps {
  subItem: SubItem;
  isActive: boolean;
}

export default function SidebarSubmenuItem({
  subItem,
  isActive: isPathActive,
}: SidebarSubmenuItemProps) {
  const t = useTranslations("sidebar");
  const pathname = usePathname();
  const hasSubItems = Boolean(subItem.subItems?.length);
  const bestChildPath = findBestMatchingSubmenuPath(subItem.subItems, pathname);
  const isActive = isPathActive ||
    (subItem.key === "siteSettings" && pathname.startsWith("/dashboard/settings/") && pathname !== "/dashboard/settings/smtp" && pathname !== "/dashboard/settings/menu") ||
    bestChildPath !== null;
  const [open, setOpen] = useState(isActive);

  if (hasSubItems) {
    return (
      <li>
        <Collapsible open={open} onOpenChange={setOpen}>
          <div className="flex items-center gap-1">
            <Link
              href={subItem.path}
              className={cn(
                "group menu-dropdown-item min-w-0 flex-1",
                isActive ? "menu-dropdown-item-active" : "menu-dropdown-item-inactive",
              )}
            >
              {t(`items.${subItem.key}`)}
            </Link>
            <CollapsibleTrigger
              aria-label={`${open ? 'Recolher' : 'Expandir'} ${t(`items.${subItem.key}`)}`}
              aria-expanded={open}
              className="grid size-8 shrink-0 place-items-center rounded-lg text-gray-500 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-white/5"
            >
              <ChevronDownIcon className={cn("size-4 transition-transform", open && "rotate-180")} />
            </CollapsibleTrigger>
          </div>
          <CollapsibleContent>
            <ul className="ms-3 mt-1 space-y-1 border-s border-gray-200 ps-2 dark:border-gray-800">
              {subItem.subItems?.map((child) => (
                <SidebarSubmenuItem
                  key={`${child.key}:${pathname}`}
                  subItem={child}
                  isActive={
                    (bestChildPath === child.path && isPathWithinRoute(pathname, child.path)) ||
                    findBestMatchingSubmenuPath(child.subItems, pathname) !== null
                  }
                />
              ))}
            </ul>
          </CollapsibleContent>
        </Collapsible>
      </li>
    );
  }

  return (
    <li>
      <Link
        href={subItem.path}
        target={subItem.target}
        className={cn(
          "group menu-dropdown-item",
          isActive
            ? "menu-dropdown-item-active"
            : "menu-dropdown-item-inactive",
        )}
      >
        {t(`items.${subItem.key}`)}
        <span className="ms-auto flex items-center gap-1">
          {subItem.new && (
            <span
              className={cn(
                "ms-auto menu-dropdown-badge",
                isActive
                  ? "menu-dropdown-badge-active"
                  : "menu-dropdown-badge-inactive",
              )}
            >
              {t("badges.new")}
            </span>
          )}
          {subItem.pro && (
            <span
              className={cn(
                "ms-auto menu-dropdown-badge-pro",
                isActive
                  ? "menu-dropdown-badge-pro-active"
                  : "menu-dropdown-badge-pro-inactive",
              )}
            >
              {t("badges.pro")}
            </span>
          )}
        </span>
      </Link>
    </li>
  );
}

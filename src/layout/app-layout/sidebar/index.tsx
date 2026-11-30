"use client";

import { Sidebar, SidebarContent, useSidebar } from "@/components/ui/sidebar";
import { usePathname } from "@/i18n/navigation";
import { useState } from "react";
import { navItems, supportItems } from "./data";
import AppSidebarHeader from "./sidebar-header";
import SidebarNavGroup from "./sidebar-nav-group";
import { MenuType, NavItem } from "./types";
import type { AppRole } from "@/lib/roles";
import { canManageContent, isAdminRole } from "@/lib/roles";
import { isPathWithinRoute } from "./route-matching";

const menuSections: { type: MenuType; labelKey: string; items: NavItem[] }[] = [
  { type: "main", labelKey: "groups.menu", items: navItems },
  { type: "support", labelKey: "groups.support", items: supportItems },
];

const findMatchingSubmenu = (path: string) => {
  const matches = (itemPath: string, key: string, target: string) =>
    isPathWithinRoute(target, itemPath) || (key === "siteSettings" && target.startsWith("/dashboard/settings/") && target !== "/dashboard/settings/smtp" && target !== "/dashboard/settings/menu");
  const containsPath = (items: NavItem["subItems"], target: string): boolean =>
    Boolean(items?.some((item) => matches(item.path, item.key, target) || containsPath(item.subItems, target)));

  for (const section of menuSections) {
    for (let index = 0; index < section.items.length; index++) {
      const nav = section.items[index];
      if (
        containsPath(nav.subItems, path)
      ) {
        return { type: section.type, index };
      }
    }
  }
  return null;
};

export default function AppSidebar({ roles }: { roles: AppRole[] }) {
  const { open, isMobile, isHovered } = useSidebar();
  const pathname = usePathname();

  const showContent = open || isHovered || isMobile;

  const [openSubmenu, setOpenSubmenu] = useState<{
    type: MenuType;
    index: number;
  } | null>(() => findMatchingSubmenu(pathname));

  const [prevPathname, setPrevPathname] = useState(pathname);
  if (prevPathname !== pathname) {
    setPrevPathname(pathname);
    setOpenSubmenu(findMatchingSubmenu(pathname));
  }

  const handleSubmenuToggle = (index: number, menuType: MenuType) => {
    setOpenSubmenu((prevOpenSubmenu) => {
      if (prevOpenSubmenu && prevOpenSubmenu.type === menuType && prevOpenSubmenu.index === index) {
        return null;
      }
      return { type: menuType, index };
    });
  };

  const isAdmin = isAdminRole(roles);
  const canManage = canManageContent(roles);
  const permittedSections = menuSections.map((section) => ({
    ...section,
    items: section.items.filter(
      (item) =>
        ((item.key !== "users" && item.key !== "settings") || isAdmin) &&
        ((item.key !== "blog" && item.key !== "partners" && item.key !== "calibrations" && item.key !== "documentation" && item.key !== "sales") ||
          canManage),
    ),
  }));
  const activeSections = permittedSections.filter((section) => section.items.length > 0);

  return (
    <Sidebar side="left" collapsible="icon">
      <AppSidebarHeader showContent={showContent} />

      <SidebarContent className="overflow-y-auto px-5 duration-300 ease-linear">
        <nav className="mb-6">
          <div className="flex flex-col gap-4">
            {activeSections.map((section) => (
              <SidebarNavGroup
                key={section.type}
                labelKey={section.labelKey}
                menuType={section.type}
                items={section.items}
                openSubmenu={openSubmenu}
                showContent={showContent}
                pathname={pathname}
                onToggleSubmenu={handleSubmenuToggle}
              />
            ))}
          </div>
        </nav>
      </SidebarContent>
    </Sidebar>
  );
}

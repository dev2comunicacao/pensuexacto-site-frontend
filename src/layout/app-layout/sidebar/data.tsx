import {
  LayoutGridIcon,
  PageIcon,
  HorizontalSlideIcon,
  GearIcon,
  UsersIcon,
  GlobeIcon,
  CartIcon,
  FileIcon,
  TargetIcon,
  LinkIcon,
  TextIcon,
  ChatIcon,
} from "@/icons";
import type { NavItem } from "./types";

export const navItems: NavItem[] = [
  {
    icon: <LayoutGridIcon className="size-6" />,
    key: "panel",
    path: "/dashboard",
  },
  {
    icon: <HorizontalSlideIcon className="size-6" />,
    key: "banners",
    path: "/dashboard/banners",
  },
  {
    icon: <TextIcon className="size-6" />,
    key: "blog",
    path: "/dashboard/blog",
  },
  {
    icon: <ChatIcon className="size-6" />,
    key: "testimonials",
    path: "/dashboard/testimonials",
  },
  {
    icon: <PageIcon className="size-6" />,
    key: "pages",
    path: "/dashboard/pages",
  },
  {
    icon: <LinkIcon className="size-6" />,
    key: "partners",
    path: "/dashboard/partners",
  },
  {
    icon: <TargetIcon className="size-6" />,
    key: "calibrations",
    path: "/dashboard/calibrations",
  },
  {
    icon: <FileIcon className="size-6" />,
    key: "documentation",
    subItems: [
      { key: "documentationList", path: "/dashboard/documentation" },
      { key: "documentationCategories", path: "/dashboard/documentation/categories" },
    ],
  },
  {
    icon: <CartIcon className="size-6" />,
    key: "sales",
    subItems: [
      { key: "salesList", path: "/dashboard/sales" },
      { key: "salesCategories", path: "/dashboard/sales/categories" },
    ],
  },
  {
    icon: <UsersIcon className="size-6" />,
    key: "users",
    path: "/dashboard/users",
  },
  {
    icon: <GearIcon className="size-6" />,
    key: "settings",
    subItems: [
      {
        key: "siteSettings",
        path: "/dashboard/settings/logo",
      },
      { key: "menu", path: "/dashboard/settings/menu" },
      { key: "smtp", path: "/dashboard/settings/smtp" },
    ],
  },
  {
    icon: <GlobeIcon className="size-6" />,
    key: "publicSite",
    path: "/",
    target: "_blank",
  },
];

export const supportItems: NavItem[] = [];

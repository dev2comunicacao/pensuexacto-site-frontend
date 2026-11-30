"use client";

import { Button } from "@/components/ui/button";
import { useSidebar } from "@/components/ui/sidebar";
import { Link } from "@/i18n/navigation";
import { HorizontalDotsIcon, MenuTwoIcon, XIcon } from "@/icons";
import ThemeToggleButton from "@/layout/header/theme-toggler";
import UserDropdown from "@/layout/header/user-dropdown";
import type { AppRole } from "@/lib/roles";
import { cn } from "@/utils";
import { useTranslations } from "next-intl";
import Image from "next/image";
import { useState } from "react";

export default function AppHeader({
  user,
}: Readonly<{ user: { name: string; email: string; roles: AppRole[] } }>) {
  const t = useTranslations("header");
  const [isApplicationMenuOpen, setApplicationMenuOpen] = useState(false);
  const { openMobile, toggleSidebar } = useSidebar();

  const toggleApplicationMenu = () => {
    setApplicationMenuOpen(!isApplicationMenuOpen);
  };

  return (
    <header className="sticky top-0 z-50 flex w-full shrink-0 border-gray-200 bg-white xl:border-b dark:border-gray-800 dark:bg-gray-900">
      <div className="flex grow flex-col items-center justify-between xl:flex-row xl:px-6">
        {/* Left side content */}
        <div className="relative flex w-full items-center justify-between gap-2 border-b border-gray-200 px-3 py-3 sm:gap-4 xl:justify-normal xl:border-b-0 xl:px-0 xl:py-4 dark:border-gray-800">
          <Button
            variant="outline"
            size="icon"
            className="text-gray-500 lg:size-11 dark:text-gray-400"
            onClick={toggleSidebar}
            aria-label={t("toggleSidebar")}
          >
            {openMobile ? (
              <XIcon className="size-6" />
            ) : (
              <MenuTwoIcon className="size-auto! rtl:-scale-x-100" />
            )}
          </Button>

          <Link
            href="/dashboard"
            className="absolute left-1/2 flex -translate-x-1/2 items-center gap-2 xl:hidden"
          >
            <Image
              src="/images/logo.png"
              alt=""
              width={36}
              height={36}
              priority
              className="size-8 shrink-0 object-contain"
            />
            <span className="text-sm font-semibold whitespace-nowrap text-gray-900 dark:text-white">
              Pensu Exacto
            </span>
          </Link>

          <Button
            variant="ghost"
            size="icon"
            onClick={toggleApplicationMenu}
            aria-label="Toggle application menu"
            className="text-gray-700 xl:hidden dark:text-gray-400"
          >
            <HorizontalDotsIcon />
          </Button>
        </div>

        {/* Right side content */}
        <div
          className={cn(
            "shadow-theme-md flex w-full items-center justify-between gap-4 px-5 py-4 xl:flex xl:justify-end xl:px-0 xl:shadow-none",
            isApplicationMenuOpen ? "flex" : "hidden",
          )}
        >
          <div className="2xsm:gap-3 flex items-center gap-2">
            <ThemeToggleButton />
          </div>
          <UserDropdown user={user} />
        </div>
      </div>
    </header>
  );
}

"use client";

import { SidebarHeader } from "@/components/ui/sidebar";
import { Link } from "@/i18n/navigation";
import { cn } from "@/utils";
import Image from "next/image";

interface AppSidebarHeaderProps {
  showContent: boolean;
}

export default function AppSidebarHeader({
  showContent,
}: AppSidebarHeaderProps) {
  return (
    <SidebarHeader className="px-5 py-8">
      <Link
        href="/dashboard"
        className={cn(
          "flex items-center",
          !showContent ? "justify-center" : "justify-start",
        )}
      >
        {showContent ? (
          <span className="flex items-center gap-2.5">
            <Image
              src="/images/logo.png"
              alt=""
              width={40}
              height={40}
              priority
              className="size-10 object-contain"
            />
            <span className="text-lg font-semibold tracking-tight text-gray-900 dark:text-white">Pensu Exacto</span>
          </span>
        ) : (
          <Image
            src="/images/logo.png"
            alt="Pensu Exacto"
            width={36}
            height={36}
            priority
            className="size-9 object-contain"
          />
        )}
      </Link>
    </SidebarHeader>
  );
}

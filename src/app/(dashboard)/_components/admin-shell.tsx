"use client";

import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import AppHeader from "@/layout/app-layout/header";
import AppSidebar from "@/layout/app-layout/sidebar";
import type { AppRole } from "@/lib/roles";

export default function AdminShell({
  children,
  user,
}: Readonly<{
  children: React.ReactNode;
  user: { name: string; email: string; roles: AppRole[] };
}>) {
  return (
    <SidebarProvider>
      <AppSidebar roles={user.roles} />
      <SidebarInset>
        <AppHeader user={user} />
        <div className="mx-auto w-full max-w-(--breakpoint-2xl) p-4 md:p-6">
          {children}
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}

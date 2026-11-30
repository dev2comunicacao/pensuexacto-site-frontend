import { Suspense } from "react";
import { setRequestLocale } from "next-intl/server";
import { connection } from "next/server";
import FullPageLoader from "@/components/common/full-page-loader";
import { requireSession } from "@/lib/session";
import AdminShell from "./_components/admin-shell";

export const instant = false;

export default function AdminLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <Suspense fallback={<FullPageLoader />}>
      <AuthenticatedAdminLayout>{children}</AuthenticatedAdminLayout>
    </Suspense>
  );
}

async function AuthenticatedAdminLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  await connection();
  setRequestLocale("en");
  const user = await requireSession();
  return <AdminShell user={user}>{children}</AdminShell>;
}

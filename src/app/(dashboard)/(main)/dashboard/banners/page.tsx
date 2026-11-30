import BannerList from "@/components/banners/banner-list";
import { requireContentManager } from "@/lib/session";
import { connection } from "next/server";

export const instant = false;

export default async function BannersPage() {
  await connection();
  await requireContentManager();
  return <BannerList />;
}

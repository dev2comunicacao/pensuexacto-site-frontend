import PartnerList from "@/components/partners/partner-list";
import { requireContentManager } from "@/lib/session";
import { connection } from "next/server";

export const instant = false;

export default async function PartnersPage() {
  await connection();
  await requireContentManager();
  return <PartnerList />;
}

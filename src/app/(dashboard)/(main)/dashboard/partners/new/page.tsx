import PartnerForm from "@/components/partners/partner-form";
import { requireContentManager } from "@/lib/session";
import { connection } from "next/server";

export const instant = false;

export default async function NewPartnerPage() {
  await connection();
  await requireContentManager();
  return <PartnerForm />;
}

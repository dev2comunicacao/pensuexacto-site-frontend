import PartnerForm from "@/components/partners/partner-form";
import { requireContentManager } from "@/lib/session";
import { connection } from "next/server";

export const instant = false;

export default async function EditPartnerPage({ params }: { params: Promise<{ id: string }> }) {
  await connection();
  await requireContentManager();
  const { id } = await params;
  return <PartnerForm partnerId={id} />;
}

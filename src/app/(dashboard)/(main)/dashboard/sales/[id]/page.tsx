import { requireContentManager } from "@/lib/session";
import SaleForm from "@/components/sales/sale-form";
export const instant = false;
export default async function EditSalePage({ params }: { params: Promise<{ id: string }> }) {
  await requireContentManager();
  const { id } = await params;
  return <SaleForm id={id} />;
}

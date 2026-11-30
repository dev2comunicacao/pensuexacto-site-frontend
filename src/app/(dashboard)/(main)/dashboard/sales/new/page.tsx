import { requireContentManager } from "@/lib/session";
import SaleForm from "@/components/sales/sale-form";
export const instant = false;
export default async function NewSalePage() {
  await requireContentManager();
  return <SaleForm />;
}

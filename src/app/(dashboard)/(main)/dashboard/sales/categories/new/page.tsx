import { requireContentManager } from "@/lib/session";
import SaleCategoryForm from "@/components/sales/sale-category-form";
export const instant = false;
export default async function NewSaleCategoryPage() {
  await requireContentManager();
  return <SaleCategoryForm />;
}

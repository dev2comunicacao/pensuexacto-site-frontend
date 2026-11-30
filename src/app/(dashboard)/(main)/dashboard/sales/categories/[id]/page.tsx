import { requireContentManager } from "@/lib/session";
import SaleCategoryForm from "@/components/sales/sale-category-form";
export const instant = false;
export default async function EditSaleCategoryPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireContentManager();
  const { id } = await params;
  return <SaleCategoryForm id={id} />;
}

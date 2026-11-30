import { connection } from "next/server";
import { requireContentManager } from "@/lib/session";
import SaleCategoryList from "@/components/sales/sale-category-list";
export const instant = false;
export default async function SaleCategoriesPage() {
  await connection();
  await requireContentManager();
  return <SaleCategoryList />;
}

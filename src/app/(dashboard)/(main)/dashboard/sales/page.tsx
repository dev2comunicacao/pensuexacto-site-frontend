import { connection } from "next/server";
import { requireContentManager } from "@/lib/session";
import SaleList from "@/components/sales/sale-list";
export const instant = false;
export default async function SalesPage() {
  await connection();
  await requireContentManager();
  return <SaleList />;
}

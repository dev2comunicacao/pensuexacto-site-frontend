import CategoryForm from "@/components/documentation/category-form";
import { requireContentManager } from "@/lib/session";
import { connection } from "next/server";

export const instant = false;

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  await connection();
  await requireContentManager();
  const { id } = await params;
  return <CategoryForm categoryId={id} />;
}

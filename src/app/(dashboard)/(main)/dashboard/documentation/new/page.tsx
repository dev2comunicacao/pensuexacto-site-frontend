import DocumentationForm from "@/components/documentation/documentation-form";
import { requireContentManager } from "@/lib/session";
import { connection } from "next/server";

export const instant = false;

export default async function Page() {
  await connection();
  await requireContentManager();
  return <DocumentationForm />;
}

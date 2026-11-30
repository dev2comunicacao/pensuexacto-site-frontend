import DocumentationList from "@/components/documentation/documentation-list";
import { requireContentManager } from "@/lib/session";
import { connection } from "next/server";

export const instant = false;

export default async function Page() {
  await connection();
  await requireContentManager();
  return <DocumentationList />;
}

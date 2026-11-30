import PageForm from "@/components/pages/page-form";
import { requireContentManager } from "@/lib/session";

export const instant = false;

export default async function NewPage() {
  await requireContentManager();
  return <PageForm />;
}

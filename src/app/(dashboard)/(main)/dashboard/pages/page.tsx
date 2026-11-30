import PageList from "@/components/pages/page-list";
import { requireContentManager } from "@/lib/session";

export const instant = false;

export default async function PagesPage() {
  await requireContentManager();
  return <PageList />;
}

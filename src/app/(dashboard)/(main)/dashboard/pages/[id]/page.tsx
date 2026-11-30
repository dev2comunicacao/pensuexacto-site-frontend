import PageForm from "@/components/pages/page-form";
import { requireContentManager } from "@/lib/session";

export const instant = false;

export default async function EditPage({ params }: { params: Promise<{ id: string }> }) {
  await requireContentManager();
  const { id } = await params;
  return <PageForm pageId={id} />;
}

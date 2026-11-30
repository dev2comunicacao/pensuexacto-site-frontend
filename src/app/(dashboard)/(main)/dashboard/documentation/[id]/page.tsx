import { Suspense } from "react";
import FullPageLoader from "@/components/common/full-page-loader";
import DocumentationForm from "@/components/documentation/documentation-form";
import { requireContentManager } from "@/lib/session";

async function DocumentationEditPage({ params }: { params: Promise<{ id: string }> }) {
  await requireContentManager();
  const { id } = await params;
  return <DocumentationForm id={id} />;
}

export default function Page({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<FullPageLoader />}>
      <DocumentationEditPage params={params} />
    </Suspense>
  );
}

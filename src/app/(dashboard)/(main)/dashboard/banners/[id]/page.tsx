import BannerForm from "@/components/banners/banner-form";
import { requireContentManager } from "@/lib/session";

export const instant = false;

export default async function EditBannerPage({ params }: { params: Promise<{ id: string }> }) {
  await requireContentManager();
  const { id } = await params;
  return <BannerForm bannerId={id} />;
}

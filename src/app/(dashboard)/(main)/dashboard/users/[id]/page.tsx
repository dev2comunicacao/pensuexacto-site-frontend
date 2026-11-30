import UserForm from "@/components/users/user-form";
import { requireAdmin } from "@/lib/session";

export const instant = false;

export default async function EditUserPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  return <UserForm userId={id} />;
}

import UserForm from "@/components/users/user-form";
import { requireAdmin } from "@/lib/session";

export const instant = false;

export default async function CreateUserPage() {
  await requireAdmin();
  return <UserForm />;
}

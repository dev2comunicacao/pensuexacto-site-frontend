import UserList from "@/components/users/user-list";
import { requireAdmin } from "@/lib/session";

export const instant = false;

export default async function UsersPage() {
  const user = await requireAdmin();
  return <UserList currentUserId={user.id} />;
}

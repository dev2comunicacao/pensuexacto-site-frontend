import "server-only";

import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { serverEnv } from "@/lib/env.server";
import { canManageContent, isAdminRole, parseAppRoles, type AppRole } from "@/lib/roles";

export type SessionUser = { id: string; name: string; email: string; roles: AppRole[] };
const ACCESS_COOKIE = "pensu_access";

const getSessionUserForToken = cache(async (token: string): Promise<SessionUser | null> => {
  try {
    const response = await fetch(`${serverEnv.API_URL}/auth/me`, {
      headers: { authorization: `Bearer ${token}` },
      cache: "no-store",
      signal: AbortSignal.timeout(5_000),
    });
    if (!response.ok) return null;
    const user = (await response.json()) as Partial<SessionUser> & { roles?: unknown };
    const roles = parseAppRoles(user.roles);
    if (
      typeof user.id !== "string" ||
      typeof user.name !== "string" ||
      typeof user.email !== "string" ||
      !roles
    ) {
      return null;
    }
    return { id: user.id, name: user.name, email: user.email, roles };
  } catch {
    return null;
  }
});

export async function getSessionUser(): Promise<SessionUser | null> {
  const token = (await cookies()).get(ACCESS_COOKIE)?.value;
  if (!token) return null;
  return getSessionUserForToken(token);
}

export async function requireSession() {
  const user = await getSessionUser();
  if (!user) redirect("/login?reason=session");
  return user;
}

export async function requireAdmin() {
  const user = await requireSession();
  if (!isAdminRole(user.roles)) redirect("/dashboard?reason=admin-required");
  return user;
}

export async function requireContentManager() {
  const user = await requireSession();
  if (!canManageContent(user.roles)) redirect("/dashboard?reason=content-role-required");
  return user;
}

export { ACCESS_COOKIE };

export const APP_ROLES = ["ADMIN", "EDITOR"] as const;

export type AppRole = (typeof APP_ROLES)[number];

export function isAppRole(value: unknown): value is AppRole {
  return typeof value === "string" && APP_ROLES.includes(value as AppRole);
}

export function parseAppRoles(value: unknown): AppRole[] | null {
  if (!Array.isArray(value) || value.length !== 1 || !value.every(isAppRole)) {
    return null;
  }

  return value;
}

export function isAdminRole(roles: readonly AppRole[]): boolean {
  return roles.includes("ADMIN");
}

export function canManageContent(roles: readonly AppRole[]): boolean {
  return roles.includes("ADMIN") || roles.includes("EDITOR");
}

export function getRoleLabel(roles: readonly AppRole[]): string {
  return isAdminRole(roles) ? "Administrador" : "Editor";
}

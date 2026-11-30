import type { SubItem } from "./types";

export function isPathWithinRoute(pathname: string, routePath: string) {
  if (routePath === "/dashboard") return pathname === routePath;
  return pathname === routePath || pathname.startsWith(`${routePath}/`);
}

export function findBestMatchingSubmenuPath(
  items: SubItem[] | undefined,
  pathname: string,
): string | null {
  const matches: string[] = [];
  for (const item of items ?? []) {
    if (isPathWithinRoute(pathname, item.path)) matches.push(item.path);
    const childMatch = findBestMatchingSubmenuPath(item.subItems, pathname);
    if (childMatch) matches.push(childMatch);
  }

  return matches.sort((first, second) => second.length - first.length)[0] ?? null;
}

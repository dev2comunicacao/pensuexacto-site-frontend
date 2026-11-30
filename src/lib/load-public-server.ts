import "server-only";
import { serverEnv } from "@/lib/env.server";

export async function loadPublicServer<T>(path: string, fallback: T): Promise<T> {
  try {
    const response = await fetch(`${serverEnv.API_URL}${path}`, {
      cache: "force-cache",
      next: { revalidate: 60 },
      signal: AbortSignal.timeout(8_000),
    });
    if (!response.ok) return fallback;
    return (await response.json()) as T;
  } catch {
    return fallback;
  }
}

export async function loadPublicCollectionServer<T>(
  path: string,
  fallback: T[] = [],
): Promise<T[]> {
  const pageSize = 100;
  const records: T[] = [];
  for (let page = 1; ; page += 1) {
    const separator = path.includes("?") ? "&" : "?";
    const batch = await loadPublicServer<T[]>(
      `${path}${separator}page=${page}&limit=${pageSize}`,
      [],
    );
    if (!Array.isArray(batch)) return records.length ? records : fallback;
    records.push(...batch);
    if (batch.length < pageSize) return records;
  }
}

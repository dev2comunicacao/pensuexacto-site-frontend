const PAGINATED_COLLECTIONS = new Set([
  "/api/admin/banners",
  "/api/admin/blog-posts",
  "/api/admin/calibrations",
  "/api/admin/documentations",
  "/api/admin/documentation-categories",
  "/api/admin/pages",
  "/api/admin/partners",
  "/api/admin/sales",
  "/api/admin/sale-categories",
  "/api/admin/testimonials",
  "/api/admin/users",
]);

async function fetchJson<T>(url: string): Promise<T> {
  const response = await fetch(url, { cache: "no-store" });
  const data = (await response.json().catch(() => null)) as { message?: string | string[] } | null;
  if (!response.ok) {
    const message = Array.isArray(data?.message) ? data.message.join(" ") : data?.message;
    throw new Error(message ?? "Não foi possível carregar os dados.");
  }
  return data as T;
}

export async function adminJsonFetcher<T>(url: string): Promise<T> {
  const collectionPath = new URL(url, "http://localhost").pathname.replace(/\/$/, "");
  if (!PAGINATED_COLLECTIONS.has(collectionPath)) return fetchJson<T>(url);

  const pageSize = 100;
  const records: unknown[] = [];
  for (let page = 1; ; page += 1) {
    const pageUrl = new URL(url, "http://localhost");
    pageUrl.searchParams.set("page", String(page));
    pageUrl.searchParams.set("limit", String(pageSize));
    const batch = await fetchJson<unknown[]>(`${pageUrl.pathname}${pageUrl.search}`);
    if (!Array.isArray(batch)) throw new Error("A API retornou uma lista inválida.");
    records.push(...batch);
    if (batch.length < pageSize) break;
  }
  return records as T;
}

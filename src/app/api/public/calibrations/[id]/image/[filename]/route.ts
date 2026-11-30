import { proxyApiRequest } from '@/lib/api-proxy';

type RouteContext = { params: Promise<{ id: string; filename: string }> };

export async function GET(request: Request, { params }: RouteContext) {
  const { id, filename } = await params;
  return proxyApiRequest(
    request,
    `/calibrations/public/${encodeURIComponent(id)}/image/${encodeURIComponent(filename)}`,
  );
}

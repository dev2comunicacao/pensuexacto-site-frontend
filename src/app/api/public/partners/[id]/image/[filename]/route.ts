import { proxyApiRequest } from '@/lib/api-proxy';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string; filename: string }> },
) {
  const { id, filename } = await params;
  return proxyApiRequest(
    request,
    `/partners/public/${encodeURIComponent(id)}/image/${encodeURIComponent(filename)}`,
  );
}

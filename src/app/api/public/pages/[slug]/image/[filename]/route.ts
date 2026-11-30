import { proxyApiRequest } from '@/lib/api-proxy';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ slug: string; filename: string }> },
) {
  const { slug, filename } = await params;
  return proxyApiRequest(
    request,
    `/pages/${encodeURIComponent(slug)}/image/${encodeURIComponent(filename)}`,
  );
}

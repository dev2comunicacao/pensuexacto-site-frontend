import { proxyApiRequest } from '@/lib/api-proxy';

export async function GET(request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return proxyApiRequest(request, `/blog-posts/public/${encodeURIComponent(slug)}/image`);
}

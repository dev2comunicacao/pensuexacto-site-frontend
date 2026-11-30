import { proxyApiRequest } from '@/lib/api-proxy';

export async function GET(request: Request, { params }: { params: Promise<{ filename: string }> }) {
  const { filename } = await params;
  return proxyApiRequest(request, `/site-settings/public/logo/${encodeURIComponent(filename)}`);
}

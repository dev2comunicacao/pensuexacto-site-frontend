import { proxyApiRequest } from '@/lib/api-proxy';

export async function GET(request: Request) {
  return proxyApiRequest(request, '/documentation-categories/public');
}

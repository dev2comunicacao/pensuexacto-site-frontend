import { cookies } from 'next/headers';
import { ACCESS_COOKIE } from '@/lib/session';
import { proxyApiRequest } from '@/lib/api-proxy';
import { hasSameOrigin } from '@/lib/csrf';

type RouteContext = { params: Promise<{ path: string[] }> };

async function proxy(request: Request, context: RouteContext) {
  if (!['GET', 'HEAD', 'OPTIONS'].includes(request.method.toUpperCase()) && !hasSameOrigin(request))
    return Response.json({ message: 'Invalid request origin.' }, { status: 403 });
  const [cookieStore, { path }] = await Promise.all([cookies(), context.params]);
  const token = cookieStore.get(ACCESS_COOKIE)?.value;
  if (!token) return Response.json({ message: 'Authentication required.' }, { status: 401 });
  const suffix = path.map(encodeURIComponent).join('/');
  return proxyApiRequest(request, `/${suffix}`, token);
}

export const GET = proxy;
export const POST = proxy;
export const PATCH = proxy;
export const DELETE = proxy;

import { cookies } from 'next/headers';
import { ACCESS_COOKIE } from '@/lib/session';
import { proxyApiRequest } from '@/lib/api-proxy';

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const [cookieStore, { id }] = await Promise.all([cookies(), params]);
  const token = cookieStore.get(ACCESS_COOKIE)?.value;
  if (!token) return Response.json({ message: 'Authentication required.' }, { status: 401 });
  const upstream = await proxyApiRequest(request, `/documentations/${encodeURIComponent(id)}/file`, token);
  const disposition = upstream.headers.get('content-disposition');
  if (!disposition) return upstream;
  const headers = new Headers(upstream.headers);
  headers.set('content-disposition', disposition);
  return new Response(upstream.body, { status: upstream.status, headers });
}

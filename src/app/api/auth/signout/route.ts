import { cookies } from 'next/headers';
import { ACCESS_COOKIE } from '@/lib/session';
import { proxyApiRequest } from '@/lib/api-proxy';
import { hasSameOrigin } from '@/lib/csrf';

export async function POST(request: Request) {
  if (!hasSameOrigin(request))
    return Response.json({ message: 'Invalid request origin.' }, { status: 403 });
  const cookieStore = await cookies();
  const token = cookieStore.get(ACCESS_COOKIE)?.value;
  let revoked = false;
  try {
    if (token) {
      const response = await proxyApiRequest(request, '/auth/signout', token);
      revoked = response.ok;
    }
  } finally {
    cookieStore.delete(ACCESS_COOKIE);
  }
  return Response.json({ ok: true, revoked });
}

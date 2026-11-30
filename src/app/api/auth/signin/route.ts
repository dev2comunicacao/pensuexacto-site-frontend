import { cookies } from 'next/headers';
import { ACCESS_COOKIE } from '@/lib/session';
import { serverEnv } from '@/lib/env.server';
import { hasSameOrigin } from '@/lib/csrf';
import { getForwardedClientIp } from '@/lib/forwarded-client-ip';

type SigninResponse = { accessToken: string; user: { id: string; name: string; email: string; roles: string[] } };

export async function POST(request: Request) {
  if (!hasSameOrigin(request))
    return Response.json({ message: 'Invalid request origin.' }, { status: 403 });
  let credentials: unknown;
  try {
    credentials = await request.json();
  } catch {
    return Response.json({ message: 'Enter a valid email and password.' }, { status: 400 });
  }
  if (!credentials || typeof credentials !== 'object' || Array.isArray(credentials)) {
    return Response.json({ message: 'Enter a valid email and password.' }, { status: 400 });
  }

  const { rememberMe, ...loginCredentials } = credentials as Record<string, unknown>;
  try {
    const headers: Record<string, string> = { 'content-type': 'application/json' };
    const clientIp = getForwardedClientIp(request);
    if (clientIp) headers['x-forwarded-for'] = clientIp;
    const upstream = await fetch(`${serverEnv.API_URL}/auth/signin`, {
      method: 'POST', headers, body: JSON.stringify(loginCredentials), cache: 'no-store',
    });
    const result = await upstream.json().catch(() => null) as SigninResponse | { message?: string | string[] } | null;
    if (!upstream.ok || !result || !('accessToken' in result) || !('user' in result)) {
      const message = result && 'message' in result ? result.message : undefined;
      return Response.json({ message: Array.isArray(message) ? message.join(' ') : message ?? 'Email or password is incorrect.' }, { status: upstream.status || 502 });
    }
    (await cookies()).set(ACCESS_COOKIE, result.accessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      ...(rememberMe === true ? { maxAge: 7 * 24 * 60 * 60 } : {}),
    });
    return Response.json({ user: result.user }, { headers: { 'cache-control': 'no-store' } });
  } catch {
    return Response.json({ message: 'The service is temporarily unavailable.' }, { status: 503 });
  }
}

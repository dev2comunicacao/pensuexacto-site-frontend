import 'server-only';
import { isIP } from 'node:net';

/**
 * Keep only the last valid X-Forwarded-For hop. The ingress in front of Next.js
 * must append/replace the connecting client address; earlier values are client
 * controlled and must never be forwarded to the API.
 */
export function getForwardedClientIp(request: Request): string | null {
  const forwardedFor = request.headers.get('x-forwarded-for');
  if (!forwardedFor) return null;

  const hops = forwardedFor.split(',');
  const lastHop = hops.at(-1)?.trim();
  return lastHop && isIP(lastHop) ? lastHop : null;
}

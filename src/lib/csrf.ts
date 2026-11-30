import "server-only";

export function hasSameOrigin(request: Request): boolean {
  try {
    const requestOrigin = new URL(request.url).origin;
    const origin = request.headers.get("origin");
    if (origin) {
      const parsedOrigin = new URL(origin);
      return parsedOrigin.origin === origin && parsedOrigin.origin === requestOrigin;
    }

    const referer = request.headers.get("referer");
    return referer ? new URL(referer).origin === requestOrigin : false;
  } catch {
    return false;
  }
}

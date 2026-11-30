import { NextResponse, type NextRequest } from "next/server";

const ACCESS_COOKIE = "pensu_access";

export function proxy(request: NextRequest) {
  const token = request.cookies.get(ACCESS_COOKIE)?.value;
  // Optimistic gate only: the dashboard layout and API validate the token authoritatively.
  if (token) return NextResponse.next();

  const loginUrl = new URL("/login", request.url);
  loginUrl.searchParams.set("reason", "session");
  return NextResponse.redirect(loginUrl);
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/calendar/:path*",
    "/profile/:path*",
    "/form-elements/:path*",
    "/basic-tables/:path*",
    "/blank/:path*",
    "/error-404/:path*",
    "/line-chart/:path*",
    "/bar-chart/:path*",
    "/alerts/:path*",
    "/avatars/:path*",
    "/badge/:path*",
    "/buttons/:path*",
    "/images",
    "/videos/:path*",
  ],
};

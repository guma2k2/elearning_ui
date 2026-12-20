import { NextResponse, type NextRequest } from "next/server";
import {
  AUTH_COOKIES,
  GUEST_ONLY_PATHS,
  LEARNING_ROUTE_PATTERN,
  PROTECTED_PREFIXES,
  ROUTES,
  getHomeRouteForRole,
  isAdminRole,
} from "@/utils/constants";

function isProtectedPath(pathname: string): boolean {
  return (
    PROTECTED_PREFIXES.some(
      (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
    ) || LEARNING_ROUTE_PATTERN.test(pathname)
  );
}

export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const token = request.cookies.get(AUTH_COOKIES.TOKEN)?.value;
  const role = request.cookies.get(AUTH_COOKIES.ROLE)?.value;

  if (
    GUEST_ONLY_PATHS.some((path) => pathname === path) &&
    token
  ) {
    return NextResponse.redirect(
      new URL(getHomeRouteForRole(role), request.url)
    );
  }

  if (isProtectedPath(pathname)) {
    if (!token) {
      const loginUrl = new URL(ROUTES.LOGIN, request.url);
      loginUrl.searchParams.set("redirect", `${pathname}${search}`);
      return NextResponse.redirect(loginUrl);
    }

    const isAdminPath =
      pathname === ROUTES.ADMIN || pathname.startsWith(`${ROUTES.ADMIN}/`);
    if (isAdminPath && !isAdminRole(role)) {
      return NextResponse.redirect(new URL(ROUTES.FORBIDDEN, request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|images|favicon.ico|sitemap.xml|robots.txt).*)",
  ],
};

import { NextResponse, type NextRequest } from "next/server";
import {
  ADMIN_ONLY_PREFIXES,
  AUTH_COOKIES,
  GUEST_ONLY_PATHS,
  INSTRUCTOR_ONLY_PREFIXES,
  LEARNING_ROUTE_PATTERN,
  PROTECTED_PREFIXES,
  ROLES,
  ROUTES,
  getHomeRouteForRole,
  isAdminRole,
} from "@/utils/constants";

function isInside(pathname: string, prefix: string): boolean {
  return pathname === prefix || pathname.startsWith(`${prefix}/`);
}

function isProtectedPath(pathname: string): boolean {
  return (
    PROTECTED_PREFIXES.some((prefix) => isInside(pathname, prefix)) ||
    LEARNING_ROUTE_PATTERN.test(pathname)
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

    const isAdminOnly = ADMIN_ONLY_PREFIXES.some((prefix) =>
      isInside(pathname, prefix)
    );
    const isInstructorOnly = INSTRUCTOR_ONLY_PREFIXES.some((prefix) =>
      isInside(pathname, prefix)
    );
    if (
      (isInside(pathname, ROUTES.ADMIN) && !isAdminRole(role)) ||
      (isAdminOnly && role !== ROLES.ADMIN) ||
      (isInstructorOnly && role !== ROLES.INSTRUCTOR)
    ) {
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

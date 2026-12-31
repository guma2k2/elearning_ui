import { NextResponse, type NextRequest } from "next/server";
import { getSiteAddresses } from "@/lib/env";

interface StudentSiteContext {
  params: Promise<{ path?: string[] }>;
}

/**
 * Leads from a staff site to the same page on the student site. The proxy can't do it:
 * Next.js makes its redirects relative when they lead to the server's own host name,
 * which is "localhost" in development. The staff site would then redirect to itself.
 */
export async function GET(
  request: NextRequest,
  { params }: StudentSiteContext
) {
  const { path = [] } = await params;
  const page = path.map(encodeURIComponent).join("/");
  return NextResponse.redirect(
    `${getSiteAddresses().student}/${page}${request.nextUrl.search}`
  );
}

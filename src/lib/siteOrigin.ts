import type { NextRequest } from "next/server";
import { getSiteAddresses } from "@/lib/env";

/**
 * Tells the API on which site someone signs in. Each site accepts only its own kind
 * of account. At an unknown address nothing is sent, and the API refuses the sign-in.
 */
export function getSiteHeaders(request: NextRequest): Record<string, string> {
  // Next.js builds request.url from the server's own host name, not from the browser's.
  const host = request.headers.get("host")?.toLowerCase();
  const site = getSiteAddresses().find(
    (address) => new URL(address).host === host
  );
  return site ? { "X-Site-Origin": site } : {};
}

import type { NextRequest } from "next/server";
import { getServerEnv } from "@/lib/env";

/** Headers that tell the API which browser is behind a server-side call. */
export function getClientHeaders({
  headers,
}: NextRequest): Record<string, string> {
  // Without a value, fetch would send its own user agent as if it were the browser's.
  const clientHeaders = { "User-Agent": headers.get("user-agent") ?? "" };

  const { CLIENT_IP_HEADER } = getServerEnv();
  if (!CLIENT_IP_HEADER) {
    return clientHeaders;
  }
  // A proxy that appends adds its value last. Anything before it came from the browser.
  const address = headers.get(CLIENT_IP_HEADER)?.split(",").at(-1)?.trim();
  return address
    ? { ...clientHeaders, "X-Forwarded-For": address }
    : clientHeaders;
}

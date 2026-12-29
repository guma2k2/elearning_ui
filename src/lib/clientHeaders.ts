import type { NextRequest } from "next/server";
import { pickLanguage } from "@/i18n/language";
import { getServerEnv } from "@/lib/env";
import { LANGUAGE_COOKIE } from "@/utils/constants";

/** Headers that tell the API which browser and language are behind a server-side call. */
export function getClientHeaders({
  headers,
  cookies,
}: NextRequest): Record<string, string> {
  // Without a value, fetch would send its own user agent as if it were the browser's.
  const clientHeaders = {
    "User-Agent": headers.get("user-agent") ?? "",
    "Accept-Language": pickLanguage(
      cookies.get(LANGUAGE_COOKIE)?.value,
      headers.get("accept-language")
    ),
  };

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

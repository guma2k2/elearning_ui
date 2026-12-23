import type { NextRequest } from "next/server";
import { readBackendResponse, toClientResponse } from "@/lib/backendResponse";
import { getServerEnv } from "@/lib/env";

interface RouteContext {
  params: Promise<{ provider: string }>;
}

export async function GET(_request: NextRequest, { params }: RouteContext) {
  const { provider } = await params;
  const { BACKEND_URL } = getServerEnv();
  const upstream = await fetch(
    `${BACKEND_URL}/auth/social-login/${encodeURIComponent(provider)}`,
    { cache: "no-store" }
  );

  const response = toClientResponse(await readBackendResponse(upstream));
  // The state cookie must live in the browser so /auth/outbound can check it.
  for (const cookie of upstream.headers.getSetCookie()) {
    response.headers.append("set-cookie", cookie);
  }
  return response;
}

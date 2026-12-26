import { cookies } from "next/headers";
import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { setAuthCookies } from "@/lib/authCookies";
import {
  readBackendResponse,
  toClientResponse,
  toSnakeCase,
} from "@/lib/backendResponse";
import { getClientHeaders } from "@/lib/clientHeaders";
import { getServerEnv } from "@/lib/env";
import { API_ERROR_CODES } from "@/types/api";
import type { LoginResponse } from "@/types/auth";
import { OAUTH_STATE_COOKIE, SOCIAL_PROVIDERS } from "@/utils/constants";

const outboundBodySchema = z.object({
  code: z.string().min(1),
  state: z.string().min(1),
  registrationId: z.enum(SOCIAL_PROVIDERS),
});

export async function POST(request: NextRequest) {
  const parsed = outboundBodySchema.safeParse(
    await request.json().catch(() => null)
  );
  if (!parsed.success) {
    return NextResponse.json(
      {
        code: API_ERROR_CODES.BAD_REQUEST,
        message: "Missing authorization details.",
      },
      { status: 400 }
    );
  }

  const cookieStore = await cookies();
  const state = cookieStore.get(OAUTH_STATE_COOKIE)?.value;
  cookieStore.delete(OAUTH_STATE_COOKIE);

  const headers = new Headers({
    ...getClientHeaders(request),
    "Content-Type": "application/json",
  });
  if (state) {
    headers.set("Cookie", `${OAUTH_STATE_COOKIE}=${state}`);
  }

  const { BACKEND_URL } = getServerEnv();
  const upstream = await fetch(`${BACKEND_URL}/auth/outbound`, {
    method: "POST",
    headers,
    body: JSON.stringify(toSnakeCase(parsed.data)),
    cache: "no-store",
  });

  const result = await readBackendResponse(upstream);
  if (!result.ok) {
    return toClientResponse(result);
  }

  const { token, user } = result.data as LoginResponse;
  await setAuthCookies(token, user);
  return NextResponse.json({ user });
}

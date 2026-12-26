import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { setAuthCookies } from "@/lib/authCookies";
import { readBackendResponse, toClientResponse } from "@/lib/backendResponse";
import { getClientHeaders } from "@/lib/clientHeaders";
import { getServerEnv } from "@/lib/env";
import { API_ERROR_CODES } from "@/types/api";
import type { LoginResponse } from "@/types/auth";

const loginBodySchema = z.object({
  email: z.email(),
  password: z.string().min(1),
});

export async function POST(request: NextRequest) {
  const parsed = loginBodySchema.safeParse(
    await request.json().catch(() => null)
  );
  if (!parsed.success) {
    return NextResponse.json(
      {
        code: API_ERROR_CODES.BAD_REQUEST,
        message: "Please provide a valid email and password.",
      },
      { status: 400 }
    );
  }

  const { BACKEND_URL } = getServerEnv();
  const upstream = await fetch(`${BACKEND_URL}/auth/login`, {
    method: "POST",
    headers: {
      ...getClientHeaders(request),
      "Content-Type": "application/json",
    },
    body: JSON.stringify(parsed.data),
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

import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { readBackendResponse } from "@/lib/backendResponse";
import { getClientHeaders } from "@/lib/clientHeaders";
import { getServerEnv } from "@/lib/env";
import { toLoginClientResponse } from "@/lib/loginResult";
import { getSiteHeaders } from "@/lib/siteOrigin";
import { API_ERROR_CODES } from "@/types/api";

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
      ...getSiteHeaders(request),
      "Content-Type": "application/json",
    },
    body: JSON.stringify(parsed.data),
    cache: "no-store",
  });

  return toLoginClientResponse(await readBackendResponse(upstream));
}

import { NextResponse, type NextRequest } from "next/server";
import type { z } from "zod";
import { getAuthToken } from "@/lib/authCookies";
import { readBackendResponse, toSnakeCase } from "@/lib/backendResponse";
import { getClientHeaders } from "@/lib/clientHeaders";
import { getServerEnv } from "@/lib/env";
import { toLoginClientResponse } from "@/lib/loginResult";
import { API_ERROR_CODES } from "@/types/api";

/** Forwards a change that ends all tokens of the student and returns a new one. */
export async function forwardTokenChange(
  request: NextRequest,
  path: string,
  bodySchema: z.ZodType
): Promise<NextResponse> {
  const token = await getAuthToken();
  if (!token) {
    return NextResponse.json(
      {
        code: API_ERROR_CODES.UNAUTHENTICATED,
        message: "Please sign in to continue.",
      },
      { status: 401 }
    );
  }

  const parsed = bodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json(
      { code: API_ERROR_CODES.BAD_REQUEST, message: "Invalid request." },
      { status: 400 }
    );
  }

  const { BACKEND_URL } = getServerEnv();
  const upstream = await fetch(`${BACKEND_URL}${path}`, {
    method: "PUT",
    headers: {
      ...getClientHeaders(request),
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(toSnakeCase(parsed.data)),
    cache: "no-store",
  });
  return toLoginClientResponse(await readBackendResponse(upstream));
}

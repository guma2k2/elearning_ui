import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { clearSignInChallenge, getSignInChallenge } from "@/lib/authCookies";
import { readBackendResponse, toSnakeCase } from "@/lib/backendResponse";
import { getClientHeaders } from "@/lib/clientHeaders";
import { getServerEnv } from "@/lib/env";
import { toLoginClientResponse } from "@/lib/loginResult";
import { API_ERROR_CODES, SIGN_IN_ENDED_CODES } from "@/types/api";
import { CODE_LENGTH } from "@/utils/constants";

const codeBodySchema = z.object({ code: z.string().length(CODE_LENGTH) });

export async function POST(request: NextRequest) {
  const parsed = codeBodySchema.safeParse(
    await request.json().catch(() => null)
  );
  if (!parsed.success) {
    return NextResponse.json(
      { code: API_ERROR_CODES.BAD_REQUEST, message: "Please provide a code." },
      { status: 400 }
    );
  }

  const challengeId = await getSignInChallenge();
  if (!challengeId) {
    return NextResponse.json(
      {
        code: API_ERROR_CODES.MFA_CHALLENGE_EXPIRED,
        message: "This sign-in has expired.",
      },
      { status: 400 }
    );
  }

  const { BACKEND_URL } = getServerEnv();
  const upstream = await fetch(`${BACKEND_URL}/auth/mfa/verify`, {
    method: "POST",
    headers: {
      ...getClientHeaders(request),
      "Content-Type": "application/json",
    },
    body: JSON.stringify(toSnakeCase({ ...parsed.data, challengeId })),
    cache: "no-store",
  });

  const result = await readBackendResponse(upstream);
  if (!result.ok && SIGN_IN_ENDED_CODES.includes(result.error.code)) {
    await clearSignInChallenge();
  }
  return toLoginClientResponse(result);
}

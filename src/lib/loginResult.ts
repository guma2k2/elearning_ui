import { NextResponse } from "next/server";
import { setAuthCookies } from "@/lib/authCookies";
import { toClientResponse, type BackendResult } from "@/lib/backendResponse";
import { API_ERROR_CODES } from "@/types/api";
import type { LoginResponse } from "@/types/auth";

/** Stores the new token of a login response in the cookies and returns only the user. */
export async function toLoginClientResponse(
  result: BackendResult
): Promise<NextResponse> {
  if (!result.ok) {
    return toClientResponse(result);
  }

  const login = result.data as LoginResponse;
  if (login.mfaRequired) {
    return NextResponse.json(
      {
        code: API_ERROR_CODES.MFA_NOT_SUPPORTED,
        message: "Two-step login is not supported on the website yet.",
      },
      { status: 403 }
    );
  }

  await setAuthCookies(login.token, login.user);
  return NextResponse.json({ user: login.user });
}

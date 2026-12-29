import { NextResponse } from "next/server";
import {
  clearSignInChallenge,
  setAuthCookies,
  setSignInChallenge,
} from "@/lib/authCookies";
import { toClientResponse, type BackendResult } from "@/lib/backendResponse";
import type { LoginResponse, SignInResult } from "@/types/auth";

/** Keeps the token, or the id of a sign-in that needs a code, in cookies that scripts cannot read. */
export async function toLoginClientResponse(
  result: BackendResult
): Promise<NextResponse> {
  if (!result.ok) {
    return toClientResponse(result);
  }

  const login = result.data as LoginResponse;
  if (login.mfaRequired) {
    await setSignInChallenge(login.challengeId);
    return NextResponse.json({ user: null } satisfies SignInResult);
  }

  await clearSignInChallenge();
  await setAuthCookies(login.token, login.user);
  return NextResponse.json({ user: login.user } satisfies SignInResult);
}

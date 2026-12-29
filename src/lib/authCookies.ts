import { cookies } from "next/headers";
import { setLanguageCookie } from "@/lib/requestLanguage";
import type { AuthUser, SessionResponse } from "@/types/auth";
import { AUTH_COOKIES, SIGN_IN_CHALLENGE_COOKIE } from "@/utils/constants";

const DEFAULT_MAX_AGE_SECONDS = 60 * 60 * 24 * 7;

/** As long as the API accepts a code for it. */
const SIGN_IN_CHALLENGE_MAX_AGE_SECONDS = 60 * 5;

export function parseJwtMaxAge(token: string): number {
  const parts = token.split(".");
  if (parts.length !== 3) {
    return DEFAULT_MAX_AGE_SECONDS;
  }
  try {
    const payload = JSON.parse(
      Buffer.from(parts[1], "base64url").toString("utf8")
    ) as { exp?: unknown };
    if (typeof payload.exp === "number") {
      const remaining = Math.floor(payload.exp - Date.now() / 1000);
      return remaining > 0 ? remaining : 0;
    }
  } catch {
    return DEFAULT_MAX_AGE_SECONDS;
  }
  return DEFAULT_MAX_AGE_SECONDS;
}

function getBaseCookieOptions(maxAge: number) {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge,
  };
}

export async function setAuthCookies(
  token: string,
  user: AuthUser
): Promise<void> {
  const cookieStore = await cookies();
  const maxAge = parseJwtMaxAge(token);
  const options = getBaseCookieOptions(maxAge);

  cookieStore.set(AUTH_COOKIES.TOKEN, token, options);
  cookieStore.set(AUTH_COOKIES.ROLE, user.role, options);
  await setUserCookie(token, user);
}

/**
 * Updates the stored user without writing the token again. A password change can
 * replace the token meanwhile, and writing the old one back would end the session.
 * The website follows the language of the account.
 */
export async function setUserCookie(
  token: string,
  user: AuthUser
): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(
    AUTH_COOKIES.USER,
    encodeURIComponent(JSON.stringify(user)),
    getBaseCookieOptions(parseJwtMaxAge(token))
  );
  await setLanguageCookie(user.language);
}

export async function clearAuthCookies(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(AUTH_COOKIES.TOKEN);
  cookieStore.delete(AUTH_COOKIES.ROLE);
  cookieStore.delete(AUTH_COOKIES.USER);
}

export async function setSignInChallenge(challengeId: string): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(
    SIGN_IN_CHALLENGE_COOKIE,
    challengeId,
    getBaseCookieOptions(SIGN_IN_CHALLENGE_MAX_AGE_SECONDS)
  );
}

export async function getSignInChallenge(): Promise<string | null> {
  const cookieStore = await cookies();
  return cookieStore.get(SIGN_IN_CHALLENGE_COOKIE)?.value ?? null;
}

export async function clearSignInChallenge(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(SIGN_IN_CHALLENGE_COOKIE);
}

export async function getAuthToken(): Promise<string | null> {
  const cookieStore = await cookies();
  return cookieStore.get(AUTH_COOKIES.TOKEN)?.value ?? null;
}

export async function getServerSession(): Promise<SessionResponse> {
  const cookieStore = await cookies();
  const token = cookieStore.get(AUTH_COOKIES.TOKEN)?.value;
  const rawUser = cookieStore.get(AUTH_COOKIES.USER)?.value;

  if (!token || !rawUser) {
    return { authenticated: false, user: null };
  }

  try {
    const user = JSON.parse(decodeURIComponent(rawUser)) as AuthUser;
    if (typeof user.id !== "number" || typeof user.email !== "string") {
      return { authenticated: false, user: null };
    }
    return { authenticated: true, user };
  } catch {
    return { authenticated: false, user: null };
  }
}

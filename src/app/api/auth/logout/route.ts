import { NextResponse, type NextRequest } from "next/server";
import { clearAuthCookies, getAuthToken } from "@/lib/authCookies";
import { getClientHeaders } from "@/lib/clientHeaders";
import { getServerEnv } from "@/lib/env";

const LOGOUT_TIMEOUT_MS = 5000;

async function endSession(request: NextRequest, token: string): Promise<void> {
  const { BACKEND_URL } = getServerEnv();
  const upstream = await fetch(`${BACKEND_URL}/auth/logout`, {
    method: "POST",
    headers: {
      ...getClientHeaders(request),
      Authorization: `Bearer ${token}`,
    },
    cache: "no-store",
    signal: AbortSignal.timeout(LOGOUT_TIMEOUT_MS),
  });
  if (!upstream.ok) {
    throw new Error(`The API answered with status ${upstream.status}`);
  }
}

export async function POST(request: NextRequest) {
  const token = await getAuthToken();
  if (token) {
    try {
      await endSession(request, token);
    } catch (error) {
      // The user must be able to log out in this browser even when the API is down.
      console.error("Could not end the login session on the API:", error);
    }
  }

  await clearAuthCookies();
  return NextResponse.json({ success: true });
}

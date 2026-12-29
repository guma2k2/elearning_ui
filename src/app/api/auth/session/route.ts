import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { LANGUAGES } from "@/i18n/language";
import {
  getAuthToken,
  getServerSession,
  setUserCookie,
} from "@/lib/authCookies";
import type { AuthUser } from "@/types/auth";

const authUserSchema = z.object({
  id: z.number(),
  photoUrl: z.string(),
  email: z.email(),
  firstName: z.string(),
  active: z.boolean(),
  lastName: z.string(),
  gender: z.enum(["", "MALE", "FEMALE"]),
  role: z.string(),
  dateOfBirth: z.string(),
  timezone: z.string().nullable(),
  language: z.enum(LANGUAGES),
});

export async function GET() {
  const session = await getServerSession();
  return NextResponse.json(session);
}

export async function PUT(request: NextRequest) {
  const token = await getAuthToken();
  if (!token) {
    return NextResponse.json({ code: "unauthenticated", message: "Unauthorized" }, { status: 401 });
  }

  const parsed = authUserSchema.safeParse(
    await request.json().catch(() => null)
  );
  if (!parsed.success) {
    return NextResponse.json(
      { code: "bad_request", message: "Invalid user profile payload." },
      { status: 400 }
    );
  }

  const user: AuthUser = parsed.data;
  await setUserCookie(token, user);
  return NextResponse.json({ authenticated: true, user });
}

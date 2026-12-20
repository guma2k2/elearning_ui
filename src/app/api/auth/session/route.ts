import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import {
  getAuthToken,
  getServerSession,
  setAuthCookies,
} from "@/lib/authCookies";
import type { AuthUser } from "@/types/auth";

const authUserSchema = z.object({
  id: z.number(),
  photoURL: z.string().optional(),
  photo: z.string().optional(),
  email: z.email(),
  firstName: z.string(),
  active: z.boolean(),
  lastName: z.string(),
  gender: z.string(),
  role: z.string(),
  dateOfBirth: z.string(),
});

export async function GET() {
  const session = await getServerSession();
  return NextResponse.json(session);
}

export async function PUT(request: NextRequest) {
  const token = await getAuthToken();
  if (!token) {
    return NextResponse.json({ details: "Unauthorized" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ details: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = authUserSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { details: "Invalid user profile payload." },
      { status: 400 }
    );
  }

  const user: AuthUser = parsed.data;
  await setAuthCookies(token, user);
  return NextResponse.json({ authenticated: true, user });
}

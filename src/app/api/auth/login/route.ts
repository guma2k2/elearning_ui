import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { setAuthCookies } from "@/lib/authCookies";
import { getServerEnv } from "@/lib/env";
import type { LoginResponse } from "@/types/auth";

const loginBodySchema = z.object({
  email: z.email(),
  password: z.string().min(1),
});

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ details: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = loginBodySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { details: "Please provide a valid email and password." },
      { status: 400 }
    );
  }

  const { BACKEND_URL } = getServerEnv();
  const upstream = await fetch(`${BACKEND_URL}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(parsed.data),
    cache: "no-store",
  });

  if (!upstream.ok) {
    const text = await upstream.text();
    const contentType =
      upstream.headers.get("content-type") ?? "application/json";
    return new NextResponse(text, {
      status: upstream.status,
      headers: { "content-type": contentType },
    });
  }

  const data = (await upstream.json()) as LoginResponse;
  await setAuthCookies(data.token, data.user);
  return NextResponse.json({ user: data.user });
}

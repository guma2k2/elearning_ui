import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { LANGUAGES } from "@/i18n/language";
import { setLanguageCookie } from "@/lib/requestLanguage";
import { API_ERROR_CODES } from "@/types/api";

const languageBodySchema = z.object({ language: z.enum(LANGUAGES) });

/** Stores the choice of a visitor. For an account, /api/auth/session does it. */
export async function PUT(request: NextRequest) {
  const parsed = languageBodySchema.safeParse(
    await request.json().catch(() => null)
  );
  if (!parsed.success) {
    return NextResponse.json(
      { code: API_ERROR_CODES.BAD_REQUEST, message: "Unknown language." },
      { status: 400 }
    );
  }
  await setLanguageCookie(parsed.data.language);
  return new NextResponse(null, { status: 204 });
}

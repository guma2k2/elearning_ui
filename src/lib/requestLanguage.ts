import { cookies, headers } from "next/headers";
import { pickLanguage, type Language } from "@/i18n/language";
import { LANGUAGE_COOKIE } from "@/utils/constants";

const ONE_YEAR_SECONDS = 60 * 60 * 24 * 365;

export async function getRequestLanguage(): Promise<Language> {
  const [cookieStore, headerStore] = await Promise.all([cookies(), headers()]);
  return pickLanguage(
    cookieStore.get(LANGUAGE_COOKIE)?.value,
    headerStore.get("accept-language")
  );
}

export async function setLanguageCookie(language: Language): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(LANGUAGE_COOKIE, language, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: ONE_YEAR_SECONDS,
  });
}

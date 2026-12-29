export const LANGUAGES = ["en", "vi"] as const;

export type Language = (typeof LANGUAGES)[number];

export const LANGUAGE_NAMES: Record<Language, string> = {
  en: "English",
  vi: "Tiếng Việt",
};

const DEFAULT_LANGUAGE: Language = "en";

function findLanguage(tag: string | undefined): Language | undefined {
  return LANGUAGES.find((language) => language === tag);
}

/** The stored choice counts first, then the first supported language of the browser. */
export function pickLanguage(
  stored: string | undefined,
  acceptLanguage: string | null
): Language {
  const browserLanguages = (acceptLanguage ?? "")
    .split(",")
    .map((entry) => findLanguage(entry.trim().split(/[-;]/)[0].toLowerCase()));

  return (
    findLanguage(stored) ?? browserLanguages.find(Boolean) ?? DEFAULT_LANGUAGE
  );
}

"use client";

import { createContext, useContext, type ReactNode } from "react";
import type { Language } from "@/i18n/language";
import type { Messages } from "@/i18n/en";
import { MESSAGES } from "@/i18n/messages";

const LanguageContext = createContext<Language>("en");

interface LanguageProviderProps {
  language: Language;
  children: ReactNode;
}

export function LanguageProvider({
  language,
  children,
}: LanguageProviderProps) {
  return <LanguageContext value={language}>{children}</LanguageContext>;
}

export function useLanguage(): Language {
  return useContext(LanguageContext);
}

export function useMessages(): Messages {
  return MESSAGES[useLanguage()];
}

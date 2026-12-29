import type { ReactNode } from "react";
import { LanguageProvider } from "@/i18n/LanguageProvider";

interface EnglishContentProps {
  children: ReactNode;
}

/** Keeps pages that are not translated yet completely in English. */
export function EnglishContent({ children }: EnglishContentProps) {
  return (
    <LanguageProvider language="en">
      <div lang="en" className="contents">
        {children}
      </div>
    </LanguageProvider>
  );
}

import type { ReactNode } from "react";
import { EnglishContent } from "@/i18n/EnglishContent";

interface ProfileLayoutProps {
  children: ReactNode;
}

export default function ProfileLayout({ children }: ProfileLayoutProps) {
  return <EnglishContent>{children}</EnglishContent>;
}

import type { ReactNode } from "react";
import { EnglishContent } from "@/i18n/EnglishContent";

interface MyLearningLayoutProps {
  children: ReactNode;
}

export default function MyLearningLayout({ children }: MyLearningLayoutProps) {
  return <EnglishContent>{children}</EnglishContent>;
}

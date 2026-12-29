import type { ReactNode } from "react";
import { EnglishContent } from "@/i18n/EnglishContent";

interface CourseLayoutProps {
  children: ReactNode;
}

export default function CourseLayout({ children }: CourseLayoutProps) {
  return <EnglishContent>{children}</EnglishContent>;
}

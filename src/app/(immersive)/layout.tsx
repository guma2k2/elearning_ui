import type { ReactNode } from "react";
import { EnglishContent } from "@/i18n/EnglishContent";

interface ImmersiveLayoutProps {
  children: ReactNode;
}

export default function ImmersiveLayout({ children }: ImmersiveLayoutProps) {
  return (
    <div className="min-h-screen bg-background">
      <EnglishContent>{children}</EnglishContent>
    </div>
  );
}

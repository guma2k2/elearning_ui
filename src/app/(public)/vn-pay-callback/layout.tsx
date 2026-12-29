import type { ReactNode } from "react";
import { EnglishContent } from "@/i18n/EnglishContent";

interface PaymentResultLayoutProps {
  children: ReactNode;
}

export default function PaymentResultLayout({ children }: PaymentResultLayoutProps) {
  return <EnglishContent>{children}</EnglishContent>;
}

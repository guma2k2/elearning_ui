import Link from "next/link";
import type { ReactNode } from "react";
import { EnglishContent } from "@/i18n/EnglishContent";
import { ROUTES } from "@/utils/constants";

interface AuthLayoutProps {
  children: ReactNode;
}

export default function AuthLayout({ children }: AuthLayoutProps) {
  return (
    <div className="flex min-h-screen flex-col bg-muted/30">
      <header className="border-b bg-background">
        <div className="mx-auto flex h-16 max-w-7xl items-center px-4 sm:px-6 lg:px-8">
          <Link href={ROUTES.HOME} className="text-lg font-bold tracking-tight">
            E-Learning
          </Link>
        </div>
      </header>
      <main className="flex flex-1 items-center justify-center px-4 py-12">
        <EnglishContent>{children}</EnglishContent>
      </main>
    </div>
  );
}

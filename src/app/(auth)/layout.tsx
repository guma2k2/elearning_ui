import Link from "next/link";
import type { ReactNode } from "react";
import { ROUTES } from "@/utils/constants";

interface AuthLayoutProps {
  children: ReactNode;
}

export default function AuthLayout({ children }: AuthLayoutProps) {
  return (
    <div className="min-h-screen bg-muted pb-12">
      <header className="flex h-16 items-center border-b bg-background px-4 sm:px-8">
        <Link href={ROUTES.HOME} className="text-lg font-bold tracking-tight">
          E-Learning
        </Link>
      </header>
      <main className="mx-auto w-full max-w-[472px] px-4 pt-6 sm:pt-12">
        {children}
      </main>
    </div>
  );
}

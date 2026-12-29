"use client";

import Link from "next/link";
import { useMessages } from "@/i18n/LanguageProvider";
import { useAuthStore } from "@/store/authStore";
import { ROUTES } from "@/utils/constants";

export function SiteFooter() {
  const { common, footer } = useMessages();
  const isVisitor = useAuthStore(
    (state) => state.isHydrated && !state.isAuthenticated
  );

  return (
    <footer className="border-t bg-muted/30">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 py-8 sm:flex-row sm:px-6 lg:px-8">
        <Link href={ROUTES.HOME} className="font-bold tracking-tight">
          E-Learning
        </Link>
        <nav
          aria-label={footer.label}
          className="flex flex-wrap items-center gap-6 text-sm text-muted-foreground"
        >
          <Link href={ROUTES.HOME} className="hover:text-foreground">
            {footer.home}
          </Link>
          <Link href={ROUTES.COURSES_SEARCH} className="hover:text-foreground">
            {footer.browseCourses}
          </Link>
          {isVisitor && (
            <>
              <Link href={ROUTES.LOGIN} className="hover:text-foreground">
                {common.signIn}
              </Link>
              <Link href={ROUTES.REGISTER} className="hover:text-foreground">
                {footer.signUp}
              </Link>
            </>
          )}
        </nav>
      </div>
    </footer>
  );
}

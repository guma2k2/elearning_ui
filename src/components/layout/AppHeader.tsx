"use client";

import Link from "next/link";
import { BookOpen, Search } from "lucide-react";
import { AccountMenu } from "@/components/layout/AccountMenu";
import { CartMenu } from "@/components/layout/CartMenu";
import { CategoryMenu } from "@/components/layout/CategoryMenu";
import { HeaderSearch } from "@/components/layout/HeaderSearch";
import { LanguageMenu } from "@/components/layout/LanguageMenu";
import { MobileMenu } from "@/components/layout/MobileMenu";
import { NotificationMenu } from "@/components/layout/NotificationMenu";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import { useMessages } from "@/i18n/LanguageProvider";
import { useAuthStore, useIsStudent } from "@/store/authStore";
import { ROUTES } from "@/utils/constants";

export function AppHeader() {
  const { common, header } = useMessages();
  const user = useAuthStore((state) => state.user);
  const isHydrated = useAuthStore((state) => state.isHydrated);
  const isStudent = useIsStudent();

  return (
    <header className="sticky top-0 z-40 border-b bg-background">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-1 px-4 sm:px-6 md:gap-5 lg:px-8">
        <MobileMenu />

        <Link
          href={ROUTES.HOME}
          className="shrink-0 rounded-md text-lg font-bold tracking-tight focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        >
          E-Learning
        </Link>

        <div className="hidden h-11 min-w-0 max-w-[600px] flex-1 rounded-lg border border-input bg-background has-[input:focus]:border-ring has-[input:focus]:ring-1 has-[input:focus]:ring-ring md:flex">
          <CategoryMenu />
          <HeaderSearch />
        </div>

        <nav
          aria-label={header.account}
          className="ml-auto flex shrink-0 items-center gap-0.5"
        >
          <Button variant="ghost" size="icon" className="md:hidden" asChild>
            <Link href={ROUTES.COURSES_SEARCH} aria-label={header.searchLabel}>
              <Search className="h-[18px] w-[18px]" />
            </Link>
          </Button>

          {isStudent && (
            <Button
              variant="ghost"
              size="sm"
              className="hidden lg:inline-flex"
              asChild
            >
              <Link href={ROUTES.MY_LEARNING}>
                <BookOpen className="h-[18px] w-[18px]" />
                {header.myLearning}
              </Link>
            </Button>
          )}

          <div className="hidden md:block">
            <LanguageMenu />
          </div>

          {isStudent && <CartMenu />}

          {!isHydrated ? (
            <div className="flex items-center gap-2" aria-busy="true">
              <Skeleton className="h-8 w-8" />
              <Skeleton className="h-8 w-20" />
            </div>
          ) : user ? (
            <>
              <NotificationMenu />
              <AccountMenu user={user} />
            </>
          ) : (
            <>
              <Button variant="ghost" size="sm" asChild>
                <Link href={ROUTES.LOGIN}>{common.signIn}</Link>
              </Button>
              <Button size="sm" className="hidden md:inline-flex" asChild>
                <Link href={ROUTES.REGISTER}>{header.getStarted}</Link>
              </Button>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}

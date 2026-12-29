"use client";

import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { HomeArt } from "@/features/catalog/components/HomeArt";
import { useMessages } from "@/i18n/LanguageProvider";
import { useAuthStore } from "@/store/authStore";
import { ROUTES } from "@/utils/constants";

export function HomeWelcome() {
  const { header, home } = useMessages();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  return (
    <section className="grid overflow-hidden border-b lg:grid-cols-2">
      <div className="flex flex-col items-start justify-center gap-5 px-4 pb-8 pt-10 sm:px-6 lg:py-14 lg:pl-[max(2rem,calc(50vw-38rem))] lg:pr-8">
        <h1 className="text-balance text-4xl font-bold leading-[1.08] tracking-tight sm:text-5xl sm:leading-[1.08]">
          {home.welcomeTitle}
        </h1>
        <p className="max-w-[460px] text-base text-muted-foreground">
          {home.welcomeText}
        </p>
        <div className="flex flex-wrap gap-3">
          <Button size="lg" asChild>
            <Link href={ROUTES.COURSES_SEARCH}>{home.exploreCourses}</Link>
          </Button>
          {!isAuthenticated && (
            <Button variant="outline" size="lg" asChild>
              <Link href={ROUTES.REGISTER}>{header.getStarted}</Link>
            </Button>
          )}
        </div>
      </div>
      <div className="h-[264px] lg:h-[432px]">
        <HomeArt />
      </div>
    </section>
  );
}

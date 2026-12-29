"use client";

import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { useMessages } from "@/i18n/LanguageProvider";
import { ROUTES } from "@/utils/constants";

export default function NotFoundPage() {
  const { common, errorPages } = useMessages();

  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 px-4 text-center">
      <p className="text-sm font-medium text-primary">404</p>
      <h1 className="text-3xl font-semibold tracking-tight">
        {errorPages.notFoundTitle}
      </h1>
      <p className="max-w-md text-sm text-muted-foreground">
        {errorPages.notFoundText}
      </p>
      <Button asChild>
        <Link href={ROUTES.HOME}>{common.backToHome}</Link>
      </Button>
    </div>
  );
}

"use client";

import Link from "next/link";
import { ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { useMessages } from "@/i18n/LanguageProvider";
import { ROUTES } from "@/utils/constants";

export default function ForbiddenPage() {
  const { common, errorPages } = useMessages();

  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 px-4 text-center">
      <ShieldAlert className="h-12 w-12 text-destructive" />
      <h1 className="text-3xl font-semibold tracking-tight">
        {errorPages.forbiddenTitle}
      </h1>
      <p className="max-w-md text-sm text-muted-foreground">
        {errorPages.forbiddenText}
      </p>
      <Button asChild>
        <Link href={ROUTES.HOME}>{common.backToHome}</Link>
      </Button>
    </div>
  );
}

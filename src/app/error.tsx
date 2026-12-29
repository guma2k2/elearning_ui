"use client";

import { Button } from "@/components/ui/Button";
import { useMessages } from "@/i18n/LanguageProvider";

interface ErrorPageProps {
  reset: () => void;
}

export default function ErrorPage({ reset }: ErrorPageProps) {
  const { common, errorPages } = useMessages();

  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 px-4 text-center">
      <h1 className="text-2xl font-semibold">{errorPages.failedTitle}</h1>
      <p className="max-w-md text-sm text-muted-foreground">
        {errorPages.failedText}
      </p>
      <Button onClick={reset}>{common.tryAgain}</Button>
    </div>
  );
}

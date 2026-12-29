"use client";

import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { useMessages } from "@/i18n/LanguageProvider";

interface LoadErrorAlertProps {
  title: string;
  onRetry: () => unknown;
}

/** Shown while a query has no data. A retry sets the query back to pending, which hides it. */
export function LoadErrorAlert({ title, onRetry }: LoadErrorAlertProps) {
  const { common } = useMessages();

  return (
    <Alert
      variant="destructive"
      title={title}
      action={
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="text-foreground"
          onClick={() => onRetry()}
        >
          {common.tryAgain}
        </Button>
      }
    />
  );
}

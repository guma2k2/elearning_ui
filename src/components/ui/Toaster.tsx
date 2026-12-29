"use client";

import { CircleAlert, CircleCheck, Info, TriangleAlert } from "lucide-react";
import { Toaster as SonnerToaster, type ToasterProps } from "sonner";
import { useMessages } from "@/i18n/LanguageProvider";

export function Toaster(props: ToasterProps) {
  const { common } = useMessages();

  return (
    <SonnerToaster
      position="top-right"
      closeButton
      containerAriaLabel={common.messages}
      icons={{
        success: <CircleCheck className="h-4 w-4 text-success" />,
        error: <CircleAlert className="h-4 w-4 text-destructive" />,
        warning: <TriangleAlert className="h-4 w-4 text-warning" />,
        info: <Info className="h-4 w-4 text-foreground" />,
      }}
      toastOptions={{
        unstyled: true,
        closeButtonAriaLabel: common.closeMessage,
        classNames: {
          toast:
            "flex w-full items-start gap-3 rounded-lg border bg-popover p-4 pr-10 text-sm text-popover-foreground shadow-lg",
          icon: "mt-0.5 shrink-0",
          content: "min-w-0 flex-1 space-y-1",
          title: "font-medium",
          description: "text-muted-foreground",
          actionButton:
            "shrink-0 font-medium text-primary underline-offset-4 hover:underline",
          closeButton:
            "absolute right-3 top-3 rounded-md p-1 text-muted-foreground hover:bg-accent hover:text-accent-foreground",
        },
      }}
      {...props}
    />
  );
}

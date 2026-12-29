"use client";

import { Skeleton } from "@/components/ui/Skeleton";
import { useMessages } from "@/i18n/LanguageProvider";

/** For the cart and the checkout. */
export function TotalLayoutSkeleton() {
  const { common } = useMessages();

  return (
    <div
      aria-busy="true"
      aria-label={common.loading}
      className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-14"
    >
      <div>
        <Skeleton className="h-7 w-48" />
        <div className="divide-y">
          {[1, 2].map((row) => (
            <div key={row} className="flex gap-3.5 py-5 sm:gap-5">
              <Skeleton className="aspect-video w-28 shrink-0 self-start sm:w-44" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-5 w-3/4" />
                <Skeleton className="h-4 w-1/3" />
                <Skeleton className="h-4 w-1/2" />
              </div>
            </div>
          ))}
        </div>
      </div>
      <Skeleton className="h-64 rounded-xl" />
    </div>
  );
}

"use client";

import { Skeleton } from "@/components/ui/Skeleton";
import { useMessages } from "@/i18n/LanguageProvider";

export function LearningSkeleton() {
  const { common } = useMessages();

  return (
    <div
      className="flex min-h-screen flex-col"
      aria-busy="true"
      aria-label={common.loading}
    >
      <div className="flex h-14 items-center gap-3 bg-inverse px-4">
        <Skeleton className="h-8 w-8 rounded-md bg-inverse-raised" />
        <Skeleton className="h-5 w-40 bg-inverse-raised sm:w-64" />
        <Skeleton className="ml-auto h-2 w-24 rounded-full bg-inverse-raised" />
      </div>
      <div className="flex flex-1">
        <div className="min-w-0 flex-1">
          <div className="bg-black">
            <Skeleton className="mx-auto aspect-video max-h-[640px] w-full rounded-none bg-inverse-raised" />
          </div>
          <div className="border-b">
            <div className="mx-auto max-w-3xl space-y-2 p-4 sm:px-6">
              <Skeleton className="h-4 w-32" />
              <Skeleton className="h-6 w-64" />
            </div>
          </div>
          <div className="mx-auto max-w-3xl space-y-4 px-4 py-6 sm:px-6">
            <Skeleton className="h-8 w-64" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-3/4" />
          </div>
        </div>
        <div className="hidden w-[368px] shrink-0 space-y-4 border-l p-4 lg:block">
          <Skeleton className="h-12 w-full rounded-lg" />
          {[1, 2, 3, 4, 5, 6].map((row) => (
            <Skeleton key={row} className="h-5 w-5/6" />
          ))}
        </div>
      </div>
    </div>
  );
}

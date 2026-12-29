"use client";

import { Skeleton } from "@/components/ui/Skeleton";
import { useMessages } from "@/i18n/LanguageProvider";

export function DetailLayoutSkeleton() {
  const { common } = useMessages();

  return (
    <div aria-busy="true" aria-label={common.loading}>
      <div className="bg-inverse">
        <div className="mx-auto max-w-7xl px-4 pb-8 pt-6 sm:px-6 lg:min-h-[300px] lg:px-8 lg:pb-12 lg:pt-10">
          <div className="space-y-4 lg:pr-[424px]">
            <Skeleton className="h-5 w-40 bg-inverse-raised" />
            <Skeleton className="h-10 w-5/6 bg-inverse-raised" />
            <Skeleton className="h-6 w-2/3 bg-inverse-raised" />
            <Skeleton className="h-5 w-48 bg-inverse-raised" />
            <Skeleton className="h-5 w-56 bg-inverse-raised" />
          </div>
        </div>
      </div>

      <div className="mx-auto grid max-w-7xl gap-10 px-4 pb-12 sm:px-6 lg:grid-cols-[minmax(0,1fr)_384px] lg:px-8 lg:pt-12">
        <div className="-mx-4 overflow-hidden border-b bg-card sm:-mx-6 lg:col-start-2 lg:row-start-1 lg:mx-0 lg:-mt-72 lg:rounded-xl lg:border">
          <Skeleton className="aspect-video rounded-none" />
          <div className="space-y-5 p-6">
            <Skeleton className="h-9 w-40" />
            <Skeleton className="h-11" />
            <Skeleton className="h-11" />
          </div>
        </div>
        <div className="space-y-4">
          <Skeleton className="h-7 w-48" />
          <div className="grid gap-3 sm:grid-cols-2">
            <Skeleton className="h-5" />
            <Skeleton className="h-5" />
            <Skeleton className="h-5" />
            <Skeleton className="h-5" />
          </div>
          <Skeleton className="h-52 rounded-xl" />
        </div>
      </div>
    </div>
  );
}

"use client";

import { Skeleton } from "@/components/ui/Skeleton";
import { useMessages } from "@/i18n/LanguageProvider";
import { cn } from "@/utils/cn";

interface CardGridSkeletonProps {
  count?: number;
  className?: string;
  showProgress?: boolean;
}

export function CardGridSkeleton({
  count = 4,
  className,
  showProgress = false,
}: CardGridSkeletonProps) {
  const { course } = useMessages();
  const items = Array.from({ length: count }, (_, i) => i);

  return (
    <div
      aria-busy="true"
      aria-label={course.loadingCourses}
      className={cn(
        "grid gap-4 sm:grid-cols-2 lg:grid-cols-4",
        className
      )}
    >
      {items.map((idx) => (
        <div
          key={idx}
          className="flex flex-col overflow-hidden rounded-xl border bg-card"
        >
          <Skeleton className="aspect-video w-full rounded-none" />
          <div className="flex flex-1 flex-col gap-2.5 p-3.5">
            <Skeleton className="h-4 w-5/6" />
            <Skeleton className="h-4 w-2/3" />
            <Skeleton className="h-3 w-1/2" />
            {showProgress ? (
              <div className="mt-1 space-y-2">
                <Skeleton className="h-1.5 w-full rounded-full" />
                <div className="flex justify-between">
                  <Skeleton className="h-3 w-16" />
                  <Skeleton className="h-3 w-20" />
                </div>
                <div className="grid grid-cols-2 gap-2 pt-1">
                  <Skeleton className="h-8 w-full rounded-md" />
                  <Skeleton className="h-8 w-full rounded-md" />
                </div>
              </div>
            ) : (
              <>
                <Skeleton className="h-3.5 w-24" />
                <Skeleton className="mt-auto h-5 w-20" />
              </>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}

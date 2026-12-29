"use client";

import { Card, CardContent } from "@/components/ui/Card";
import { Skeleton } from "@/components/ui/Skeleton";
import { useMessages } from "@/i18n/LanguageProvider";

interface ListCardsSkeletonProps {
  count?: number;
  showRating?: boolean;
}

export function ListCardsSkeleton({
  count = 3,
  showRating = false,
}: ListCardsSkeletonProps) {
  const { common } = useMessages();
  const items = Array.from({ length: count }, (_, i) => i);

  return (
    <div aria-busy="true" aria-label={common.loading} className="space-y-4">
      {items.map((idx) => (
        <Card key={idx}>
          <CardContent className="space-y-3 p-5">
            <div className="flex items-center justify-between gap-4">
              <Skeleton className="h-4 w-40" />
              <Skeleton className="h-3.5 w-24" />
            </div>
            {showRating && <Skeleton className="h-3.5 w-28" />}
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-3/4" />
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

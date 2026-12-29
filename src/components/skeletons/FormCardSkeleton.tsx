"use client";

import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import { Skeleton } from "@/components/ui/Skeleton";
import { useMessages } from "@/i18n/LanguageProvider";
import { cn } from "@/utils/cn";

interface FormCardSkeletonProps {
  fields?: number;
  showAvatar?: boolean;
  className?: string;
}

export function FormCardSkeleton({
  fields = 4,
  showAvatar = false,
  className,
}: FormCardSkeletonProps) {
  const { common } = useMessages();
  const fieldIndexes = Array.from({ length: fields }, (_, i) => i);

  return (
    <Card aria-busy="true" aria-label={common.loading} className={cn(className)}>
      <CardHeader className="space-y-2">
        <Skeleton className="h-6 w-44" />
        <Skeleton className="h-4 w-64" />
      </CardHeader>
      <CardContent className="space-y-5">
        {showAvatar && (
          <div className="flex items-center gap-4 border-b pb-5">
            <Skeleton className="h-20 w-20 shrink-0 rounded-full" />
            <div className="space-y-2">
              <Skeleton className="h-9 w-32 rounded-md" />
              <Skeleton className="h-3 w-48" />
            </div>
          </div>
        )}
        <div className="space-y-4">
          {fieldIndexes.map((idx) => (
            <div key={idx} className="space-y-2">
              <Skeleton className="h-3.5 w-24" />
              <Skeleton className="h-10 w-full rounded-md" />
            </div>
          ))}
        </div>
        <Skeleton className="h-10 w-32 rounded-md" />
      </CardContent>
    </Card>
  );
}
